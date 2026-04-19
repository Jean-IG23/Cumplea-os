import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common'; 

@Component({
  selector: 'app-root',
  standalone: true,        
  imports: [CommonModule], 
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit, OnDestroy {
  showDashboard = false;
  showUnlockButton = false; 
  introText = "Iniciando sistema de métricas...";
  
  // Corazones de fondo
  heartsList: any[] = [];

  // ==========================================
  // VARIABLES DE AUDIO (Web Audio API)
  // ==========================================
  audioMensaje = new Audio('assets/mensaje.mp3'); 
  isAudioPlaying = false;
  
  audioCtx: any;
  analyser: any;
  source: any;
  animationFrameId: any;
  // 40 barritas que inician en 5px de altura
  visualizerData: number[] = new Array(40).fill(5); 

  // ==========================================
  // VARIABLES DE VIBRACIÓN
  // ==========================================
  vibrationInterval: any;
  vibrationEnabled: boolean = false;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.ejecutarIntro();
  }

  ejecutarIntro() {
    setTimeout(() => { 
      this.introText = "Desencriptando servidor central..."; 
      this.cdr.detectChanges(); 
    }, 1500);
    
    setTimeout(() => { 
      this.introText = "Buscando expediente de: Karen..."; 
      this.cdr.detectChanges(); 
    }, 3000);
    
    setTimeout(() => { 
      this.introText = "¡Archivos confidenciales encontrados!"; 
      this.showUnlockButton = true; 
      this.cdr.detectChanges(); 
    }, 4500);
  }

  // ==========================================
  // LÓGICA DE AUDIO Y ONDAS VISUALES
  // ==========================================
  setupAudio() {
    if (!this.audioCtx) {
      // Inicializamos el motor de audio (Compatible con Chrome, Safari, Edge)
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContext();
      this.analyser = this.audioCtx.createAnalyser();
      this.source = this.audioCtx.createMediaElementSource(this.audioMensaje);
      
      this.source.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
      this.analyser.fftSize = 128; // Resolución de las ondas
    }
  }

  toggleAudio() {
    if (this.isAudioPlaying) {
      // PAUSAR
      this.audioMensaje.pause();
      this.isAudioPlaying = false;
      cancelAnimationFrame(this.animationFrameId);
      this.visualizerData.fill(5); // Aplanar las ondas al pausar
      this.cdr.detectChanges();
    } else {
      // REPRODUCIR
      this.setupAudio();
      
      // Reactivar el contexto de audio (regla de seguridad de los navegadores)
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      
      this.audioMensaje.play();
      this.isAudioPlaying = true;
      this.drawWave();

      // Cuando termina de hablar, aplanamos todo
      this.audioMensaje.onended = () => {
        this.isAudioPlaying = false;
        cancelAnimationFrame(this.animationFrameId);
        this.visualizerData.fill(5); 
        this.cdr.detectChanges();
      };
    }
  }

  drawWave() {
    if (!this.isAudioPlaying) return;

    // Bucle a 60 FPS para que la ola se vea ultra fluida
    this.animationFrameId = requestAnimationFrame(() => this.drawWave());

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(dataArray);

    // Convertir el volumen en altura visual
    for (let i = 0; i < 40; i++) {
       const valorFrecuencia = dataArray[i];
       // La base es 5px, y sube hasta 50px dependiendo de tu tono de voz
       this.visualizerData[i] = Math.max(5, (valorFrecuencia / 255) * 50);
    }
    
    this.cdr.detectChanges(); 
  }

  // ==========================================
  // LÓGICA DE VIBRACIÓN HÁPTICA
  // ==========================================
  toggleVibration(event: any) {
    this.vibrationEnabled = event.target.checked;
    
    if (this.vibrationEnabled) {
      this.vibrationInterval = setInterval(() => {
        if ('vibrate' in navigator) { 
          navigator.vibrate([100, 50, 100]); // Patrón de corazón
        }
      }, 800);
    } else {
      if (this.vibrationInterval) { 
        clearInterval(this.vibrationInterval); 
      }
    }
  }

  ngOnDestroy() {
    // Limpieza de memoria si se cierra la app
    if (this.vibrationInterval) clearInterval(this.vibrationInterval); 
    this.audioMensaje.pause(); 
    cancelAnimationFrame(this.animationFrameId);
  }

  // ==========================================
  // INICIALIZACIÓN DEL DASHBOARD
  // ==========================================
  iniciarDashboard() {
    this.showDashboard = true;
    this.cdr.detectChanges(); 
    
    setTimeout(() => { 
      this.createHearts(); 
    }, 100);
  }

  createHearts() {
    this.heartsList = Array(100).fill(0).map(() => {
      return {
        left: Math.random() * 95 + 'vw', 
        duration: (Math.random() * 5 + 4) + 's', 
        delay: Math.random() * 5 + 's',
        size: (Math.random() * 20 + 10) + 'px',
        scale: (Math.random() * 1.5 + 0.5) 
      };
    });
    this.cdr.detectChanges(); 
  }
}