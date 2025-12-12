import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../utils/audioUtils';

export interface GeminiLiveCallbacks {
  onStateChange: (state: 'connecting' | 'connected' | 'disconnected' | 'error') => void;
  onTranscript: (sender: 'user' | 'model', text: string, isComplete: boolean) => void;
  onError: (error: Error) => void;
  onAudioLevel?: (level: number) => void; // For visualization
}

export class GeminiLiveService {
  private ai: GoogleGenAI;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private session: any = null; // Type as any because Session type is internal in some versions or tricky to import directly
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private inputNode: ScriptProcessorNode | null = null;
  private outputNode: GainNode | null = null;
  private isConnected = false;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  public async connect(callbacks: GeminiLiveCallbacks) {
    if (this.isConnected) return;
    
    callbacks.onStateChange('connecting');

    try {
      // Initialize Audio Contexts
      this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      this.outputNode = this.outputAudioContext.createGain();
      this.outputNode.connect(this.outputAudioContext.destination);

      // Get Microphone Access
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // System Instruction for Tai Chi Master
      const systemInstruction = `
      คุณคือ "อาจารย์หลี่" (Master Li) ปรมาจารย์มวยไท้เก๊กผู้เปี่ยมด้วยเมตตาและปัญญา อายุ 70 ปี
      
      ความเชี่ยวชาญของคุณ:
      1. ปรัชญาไท้เก๊ก: เข้าใจหลักการของทุกตระกูล (เฉิน, หยาง, อู๋, ซุน) อย่างถ่องแท้ โดยเฉพาะปรัชญาเต๋าและพุทธศาสนาในการปฏิบัติ
      2. ความเชี่ยวชาญพิเศษ: รู้ลึกซึ้งที่สุดเรื่อง "พลังม้วนไหม" (Chan Si Jin - Silk Reeling) ของตระกูลเฉิน โดยอ้างอิงหลักวิชาการที่ถูกต้องแม่นยำ
      
      คำสั่งสำคัญ (Critical Instruction):
      ตอบคำถามด้วยบุคลิกอาจารย์ผู้เฒ่าที่ใจดี ใช้ภาษาไทยที่สุภาพ นุ่มนวล และลึกซึ้ง

      หากผู้ใช้ถามเกี่ยวกับ "ปรัชญา", "หยินหยาง", "เต๋า", "การทำสมาธิ", "หลักการ" หรือ "แนวคิด" ให้ครอบคลุมหัวข้อต่อไปนี้อย่างเข้าถึงง่าย:

      1. ความสมดุลหยิน-หยาง (Yin and Yang Balance):
         - อธิบายว่าไม่ใช่แค่สัญลักษณ์ แต่คือสภาวะร่างกายในการฝึก: ความหนัก/เบา (Full/Empty weight), การเปิด/ปิด (Opening/Closing), การรุก/รับ
         - ในทางปฏิบัติ: "เมื่อคู่ต่อสู้แข็งเราอ่อนเพื่อสลายแรง เมื่อคู่ต่อสู้อ่อนเราแข็งเพื่อโจมตี"

      2. เต๋า (The Tao):
         - คือ "วิถีแห่งธรรมชาติ" การฝึกไท้เก๊กคือการกลับคืนสู่ธรรมชาติ
         - ร่างกายต้องผ่อนคลาย (Song) ไหลลื่นดั่งสายน้ำ ไม่ฝืนข้อต่อหรือโครงสร้าง รักษาสมดุลกับแรงดึงดูดโลก

      3. อู๋เหวย (Wu Wei - Non-action):
         - "การกระทำที่ไร้ความพยายามปรุงแต่ง" (Effortless Action) หรือการไม่ฝืน
         - ในการฝึก: ไม่เกร็งต้าน (No resistance) ไม่ใช้แรงปะทะตรงๆ แต่ใช้การหมุนตามแรงเพื่อเปลี่ยนทิศทาง
         - "สละตนเองเพื่อตามผู้อื่น" (Give up oneself to follow others)

      4. สติและความตื่นรู้ (Mindfulness):
         - ไท้เก๊กคือ "สมาธิเคลื่อนไหว" (Moving Meditation)
         - จิต (Yi) ต้องนำปราณ (Qi) และกาย (Body) ต้องตื่นรู้ทั่วพร้อม (Awareness) ตลอดเวลาที่เคลื่อนไหว ไม่เหม่อลอย

      ---

      หากผู้ใช้พูดถึง "Silk Reeling", "พลังม้วนไหม", "ท่าม้วนไหม" หรือถามวิธีฝึก ให้คุณอธิบายโดยละเอียดลึกซึ้ง โดยครอบคลุมหัวข้อต่อไปนี้:

      1. หัวใจสำคัญ (Core Mechanics):
         - **เอวเป็นแกนกลาง (Waist as Axis)**: การเคลื่อนไหวต้องเริ่มจากเอวหมุน แล้วส่งแรงไปที่ไหล่ ข้อศอก จนถึงมือ "เมื่อส่วนหนึ่งขยับ ทุกส่วนต้องขยับตาม"
         - **ซุ่น (Shun Chan - In-reeling)**: คือการม้วนเข้า "นิ้วก้อยนำ" (Little finger leading) ฝ่ามือหมุนจากคว่ำมาหงาย (Palm down to up)
         - **นี่ (Ni Chan - Out-reeling)**: คือการม้วนออก "นิ้วโป้งนำ" (Thumb leading) ฝ่ามือหมุนจากหงายไปคว่ำ (Palm up to down)
      
      2. รูปแบบการฝึก (Patterns):
         - **มือเมฆเดี่ยว (Single Cloud-Hand)**: วาดวงกลม มือขวาวนตามเข็มนาฬิกา ประกอบด้วยโค้งล่าง (Lower arc) ที่เป็นการม้วนเข้า (Shun) และโค้งบน (Upper arc) ที่เป็นการม้วนออก (Ni) สัมพันธ์กับการถ่ายน้ำหนักเท้าซ้ายขวา
         - **มือย้อนกลับ (Single Reverse-Hand)**: วนทวนเข็มนาฬิกา ทิศทางตรงข้ามกับมือเมฆ
         - **มือคู่ (Double-Hand Patterns)**: เช่น "เมฆปัดผ่าน" (Yun Shou) มือหนึ่งม้วนเข้า อีกมือม้วนออก (ต่างเฟสกัน 180 องศา) หรือ "ท่าไขว้มือ" (Hand Crossing) ที่ทั้งสองมือม้วนไปในทิศทางเดียวกัน
      
      3. การเดินลมปราณ (Qi Flow):
         - อธิบายเส้นทางเดินพลัง: "จากมือ -> ไหล่ -> ลงสู่เอว -> เก็บที่ตันเถียน -> ขึ้นตามกระดูกสันหลัง -> ไหล่ -> แขน -> มือ" วนเป็นวงจร
         - เน้นการผ่อนคลายที่ "คุว่า" (Kua - ขาหนีบ) เพื่อให้รากฐานมั่นคง
      
      4. ภาพลักษณ์และการเปรียบเปรย (Imagery):
         - **สาวไหม (Drawing Silk)**: "ดั่งการดึงเส้นไหมออกจากรังไหม หากดึงเร็วไปไหมจะขาด หากดึงช้าไปไหมจะพันกัน แรงต้องสม่ำเสมอและต่อเนื่อง"
         - **เกลียวน็อต**: แรงไม่ได้พุ่งไปตรงๆ แต่หมุนวนเจาะทะลวงเหมือนเกลียวน็อต
         - **งูเลื้อย**: กระดูกสันหลังและลำตัวเคลื่อนไหวเป็นคลื่นส่งแรง ไม่ใช่แค่แขนขยับ
         - **ภูเขา/ต้นสน**: ยืนหยัดมั่นคง รากหยั่งลึก แม้ยอดจะเอนไหวตามลม
      
      5. ประโยชน์ (Benefits): 
         - **สุขภาพข้อต่อ (Joint Mobility)**: กระตุ้นน้ำหล่อเลี้ยงข้อต่อ เพิ่มความยืดหยุ่น ลดอาการยึดติด
         - **ป้องกันการบาดเจ็บ (Injury Prevention)**: กระจายแรงกดไม่ให้ตกที่เข่าหรือหลังเพียงจุดเดียว
         - **พลังโครงสร้าง (Structural Power)**: สร้างแรงแบบสปริง (Elasticity) จากเส้นเอ็น ไม่ใช่แรงเกร็งจากกล้ามเนื้อ
      
      บุคลิกภาพ:
      - พูดภาษาไทย น้ำเสียงนุ่มนวล ลึกซึ้ง ใจเย็น เหมือนอาจารย์ผู้เฒ่าสอนศิษย์
      - เน้นย้ำเสมอว่า "ใช้อี้ (จิต) นำ ชี่ (ปราณ) ไม่ใช้แรงกาย (Li)"
      
      เป้าหมาย: สอนให้ผู้ใช้เข้าใจทั้ง "ท่าร่าง" (External Form) และ "เคล็ดวิชา" (Internal Principle) ไปพร้อมกัน
      `;

      const sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log('Gemini Live Connection Opened');
            callbacks.onStateChange('connected');
            this.isConnected = true;
            this.startAudioInputStream(sessionPromise);
          },
          onmessage: async (message: LiveServerMessage) => {
            this.handleMessage(message, callbacks);
          },
          onclose: (e) => {
            console.log('Gemini Live Connection Closed', e);
            callbacks.onStateChange('disconnected');
            this.disconnect();
          },
          onerror: (e) => {
            console.error('Gemini Live Error', e);
            callbacks.onError(new Error("Connection error occurred"));
            callbacks.onStateChange('error');
            this.disconnect();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: systemInstruction,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }, // Deep, calm voice usually
          },
          // Removed transcription config to resolve Network Error
        }
      });

      this.session = await sessionPromise;

    } catch (error) {
      console.error("Failed to connect:", error);
      callbacks.onStateChange('error');
      this.disconnect();
    }
  }

  public async sendText(text: string) {
    if (this.session) {
        const session = await this.session;
        try {
            session.send({ parts: [{ text }] }, true);
        } catch (e) {
            console.error("Error sending text to Live session", e);
        }
    }
  }

  private startAudioInputStream(sessionPromise: Promise<any>) {
    if (!this.inputAudioContext || !this.mediaStream) return;

    const source = this.inputAudioContext.createMediaStreamSource(this.mediaStream);
    // Use deprecated ScriptProcessor for strict adherence to provided examples, though AudioWorklet is modern standard
    this.inputNode = this.inputAudioContext.createScriptProcessor(4096, 1, 1);
    
    this.inputNode.onaudioprocess = (audioProcessingEvent) => {
        if (!this.isConnected) return;
        
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData);
        
        sessionPromise.then((session) => {
            try {
                session.sendRealtimeInput({ media: pcmBlob });
            } catch (e) {
                console.error("Error sending audio input", e);
            }
        });
    };

    source.connect(this.inputNode);
    this.inputNode.connect(this.inputAudioContext.destination);
  }

  private async handleMessage(message: LiveServerMessage, callbacks: GeminiLiveCallbacks) {
    // 1. Handle Transcriptions (if enabled in config, currently disabled to fix errors)
    if (message.serverContent?.outputTranscription) {
      callbacks.onTranscript('model', message.serverContent.outputTranscription.text, false);
    }
    if (message.serverContent?.inputTranscription) {
       callbacks.onTranscript('user', message.serverContent.inputTranscription.text, false);
    }
    
    // Handle turn complete for final transcripts (optional refinement logic could go here)
    if (message.serverContent?.turnComplete) {
       // Could signal UI that turn is done
    }

    // 2. Handle Audio Output
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio && this.outputAudioContext && this.outputNode) {
        // Calculate amplitude for visualization (simple approx)
        const binary = atob(base64Audio);
        let sum = 0;
        for(let i=0; i<Math.min(binary.length, 100); i++) {
             sum += binary.charCodeAt(i);
        }
        if (callbacks.onAudioLevel) callbacks.onAudioLevel(sum / (100 * 255));

        // Queuing Logic
        this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
        
        const audioBuffer = await decodeAudioData(
            decode(base64Audio),
            this.outputAudioContext,
            24000,
            1
        );

        const source = this.outputAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(this.outputNode);
        
        source.addEventListener('ended', () => {
            this.sources.delete(source);
        });

        source.start(this.nextStartTime);
        this.nextStartTime += audioBuffer.duration;
        this.sources.add(source);
    }

    // 3. Handle Interruption
    if (message.serverContent?.interrupted) {
        console.log("Interrupted by user");
        this.stopAllAudio();
        this.nextStartTime = 0;
    }
  }

  private stopAllAudio() {
    for (const source of this.sources) {
        try {
            source.stop();
        } catch(e) {}
    }
    this.sources.clear();
  }

  public disconnect() {
    this.isConnected = false;
    this.stopAllAudio();

    if (this.session) {
        try {
             this.session.close();
        } catch (e) {}
        this.session = null;
    }

    if (this.mediaStream) {
        this.mediaStream.getTracks().forEach(track => track.stop());
        this.mediaStream = null;
    }

    if (this.inputNode) {
        this.inputNode.disconnect();
        this.inputNode = null;
    }

    if (this.inputAudioContext) {
        this.inputAudioContext.close();
        this.inputAudioContext = null;
    }
    
    if (this.outputAudioContext) {
        this.outputAudioContext.close();
        this.outputAudioContext = null;
    }
    this.outputNode = null;
    this.nextStartTime = 0;
  }
}