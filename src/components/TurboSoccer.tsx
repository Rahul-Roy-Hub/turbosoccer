'use client';

import { useEffect, useRef, useState } from 'react';

// Game constants
const CAR_TYPES = [
  {
    id: "car_type_1",
    name: "Vortex Striker",
    color: "#3498db",
    spritePath: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/car1-LUDvXSXKxaB9guKMHY0kTB9oTD4nKo.png?SBNc",
    image: null,
  },
  {
    id: "car_type_2",
    name: "Inferno Charger",
    color: "#e74c3c",
    spritePath: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/car4-S6zo5F8t5T0DpaSngz8v5SyJmwUwWr.png?lIfh",
    image: null,
  },
  {
    id: "car_type_3",
    name: "Emerald Ghost",
    color: "#2ecc71",
    spritePath: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/car2-vSj7W2U8WHI09wLt66UcHwlvvcDZ2z.png?yqux",
    image: null,
  },
  {
    id: "car_type_4",
    name: "Solar Flare",
    color: "#f1c40f",
    spritePath: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/car3-VlheCLKZxCnBlsJUhA9omUG83F2MF2.png?wxq1",
    image: null,
  },
];

const TOURNAMENT_STAGES = {
  QUARTER_FINAL: "Quarter Final",
  SEMI_FINAL: "Semi Final", 
  FINAL: "Final",
  NONE: "None",
};

export function TurboSoccer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const gameRef = useRef<TurboSoccerGame | null>(null);

  useEffect(() => {
    // Check if mobile device
    const checkMobile = () => {
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        window.innerWidth <= 768;
      setIsMobile(isMobileDevice);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Initialize the game
    if (canvasRef.current) {
      gameRef.current = new TurboSoccerGame(canvasRef.current);
    }

    return () => {
      window.removeEventListener('resize', checkMobile);
      if (gameRef.current) {
        gameRef.current.destroy();
      }
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ display: 'block' }}
      />
      {isMobile && (
        <>
          <div
            id="joystickContainer"
            className="fixed bottom-5 left-5 w-32 h-32 z-10"
            style={{
              position: 'fixed',
              bottom: '5vh',
              left: '5vw',
              width: '35vmin',
              height: '35vmin',
              display: 'none',
              zIndex: 10,
            }}
          >
            <div
              id="joystickBase"
              className="absolute w-full h-full rounded-full border-4 border-white border-opacity-50"
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(128, 128, 128, 0.35)',
                borderRadius: '50%',
                border: '0.8vmin solid rgba(255, 255, 255, 0.5)',
              }}
            />
            <div
              id="joystickKnob"
              className="absolute w-1/2 h-1/2 rounded-full cursor-grab border border-white border-opacity-80"
              style={{
                position: 'absolute',
                width: '50%',
                height: '50%',
                backgroundColor: 'rgba(200, 200, 200, 0.7)',
                borderRadius: '50%',
                top: '25%',
                left: '25%',
                cursor: 'grab',
                border: '0.3vmin solid rgba(255, 255, 255, 0.8)',
              }}
            />
          </div>
          <div
            id="boostButton"
            className="fixed bottom-5 right-5 w-32 h-32 rounded-full border-4 border-white border-opacity-50 z-10 cursor-pointer items-center justify-center text-white text-2xl font-bold"
            style={{
              position: 'fixed',
              bottom: '5vh',
              right: '5vw',
              width: '35vmin',
              height: '35vmin',
              backgroundColor: 'rgba(128, 128, 128, 0.35)',
              borderRadius: '50%',
              border: '0.8vmin solid rgba(255, 255, 255, 0.5)',
              display: 'none',
              zIndex: 10,
              cursor: 'pointer',
              transition: 'background-color 0.1s ease, transform 0.1s ease',
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '5vmin',
              fontWeight: '700',
              textShadow: '1px 1px 2px #000',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              id="boostButtonImageIcon"
              alt="Boost Icon"
              className="w-16 h-16 object-contain opacity-50 hidden relative z-10"
              style={{
                width: '65%',
                height: '65%',
                objectFit: 'contain',
                opacity: 0.5,
                display: 'none',
                position: 'relative',
                zIndex: 1,
              }}
            />
            <div
              id="boostFillIndicator"
              className="absolute bottom-0 left-0 w-full h-0 bg-yellow-400 bg-opacity-70 -z-10 transition-all duration-100"
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '0%',
                backgroundColor: 'rgba(255, 223, 0, 0.7)',
                zIndex: -1,
                transition: 'height 0.1s linear',
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}

class TurboSoccerGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gameState: string = "START_SCREEN";
  private lastTime: number = 0;
  private deltaTimeFactor: number = 1;
  private TARGET_DELTA_TIME_MS: number = 16.67; // 60 FPS
  
  // Game assets
  private gameTitleImage: HTMLImageElement | null = null;
  private farcadeCupButtonImage: HTMLImageElement | null = null;
  private startScreenBgImage: HTMLImageElement | null = null;
  private stadiumBackgroundImage: HTMLImageElement | null = null;
  private ballSpriteFrames: HTMLImageElement[] = [];
  private boostSpriteImage: HTMLImageElement | null = null;
  private headlightSprite: HTMLImageElement | null = null;
  private boostButtonIconSprite: HTMLImageElement | null = null;
  private countdownImages: { [key: string]: HTMLImageElement } = {};
  private currentCountdownDisplayImage: HTMLImageElement | null = null;
  private countdownImage3: HTMLImageElement | null = null;
  private countdownImage2: HTMLImageElement | null = null;
  private countdownImage1: HTMLImageElement | null = null;
  private countdownImageGO: HTMLImageElement | null = null;
  private goalCelebrationImage: HTMLImageElement | null = null;
  private youWinImage: HTMLImageElement | null = null;
  private youLoseImage: HTMLImageElement | null = null;
  private multiplayersTextImage: HTMLImageElement | null = null;
  
  // Game state
  private isFarcadeCupButtonPressed: boolean = false;
  private playCupButtonRect: { x: number; y: number; width: number; height: number } | null = null;
  private pressScale: number = 0.95;
  
  // Car selection
  private carSelectionRects: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    carData: typeof CAR_TYPES[0];
  }> = [];
  private pressedCarRectIndex: number = -1;
  private playerSelectedCar: typeof CAR_TYPES[0] | null = null;
  
  // Game objects
  private playerCar: any = null;
  private aiCar: any = null;
  private ball: any = null;
  
  // Camera system
  private cameraFocusX: number = 0;
  private cameraFocusY: number = 0;
  private currentCameraScale: number = 1;
  private NORMAL_SCALE_LEVEL: number = 1.0;
  private INITIAL_ZOOM_LEVEL: number = 3.0;
  
  // Stadium
  private stadiumRect: { x: number; y: number; width: number; height: number } = { x: 0, y: 0, width: 0, height: 0 };
  private fieldRect: { x: number; y: number; width: number; height: number } = { x: 0, y: 0, width: 0, height: 0 };
  private goalOverlap: number = 0;
  private goalWidth: number = 0;
  private goalDepth: number = 0;
  private goalMouth: { left: number; right: number } = { left: 0, right: 0 };
  
  // Game mechanics
  private playerScore: number = 0;
  private aiScore: number = 0;
  private currentMatchTimeSeconds: number = 90;
  private MATCH_TIME_TOTAL_SECONDS: number = 90;
  private currentTournamentStage: string = TOURNAMENT_STAGES.NONE;
  private currentTournamentScore: number = 0;
  
  // Animation
  private animationId: number | null = null;
  private currentBallFrameIndex: number = 0;
  private NUM_BALL_FRAMES: number = 4;
  private BALL_ANIMATION_SPEED: number = 500;
  private timeSinceLastBallFrame: number = 0;
  
  // Joystick and keyboard controls
  private keysPressed: { [key: string]: boolean } = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    Space: false
  };
  private joystickActive: boolean = false;
  private joystickTouchId: number | null = null;
  private joystickKnobCenterX: number = 0;
  private joystickKnobCenterY: number = 0;
  private joystickRadius: number = 0;
  private knobRadius: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context from canvas');
    }
    this.ctx = ctx;
    
    this.setupCanvas();
    this.loadAssets();
    this.setupEventListeners();
    this.startGameLoop();
    
    // Draw initial screen immediately
    this.drawGame();
  }

  private setupCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    // Handle resize
    const handleResize = () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      this.updateFieldRect();
    };
    
    window.addEventListener('resize', handleResize);
    this.updateFieldRect();
  }

  private updateFieldRect() {
    // Exact match to original HTML
    this.fieldRect.width = this.canvas.width * 0.85;
    this.fieldRect.height = this.canvas.height * 0.6;
    this.fieldRect.x = (this.canvas.width - this.fieldRect.width) / 2;
    this.fieldRect.y = (this.canvas.height - this.fieldRect.height) / 2;
    
    // Update stadium rect - exact match to original
    this.stadiumRect.width = this.canvas.width * 1.5;
    this.stadiumRect.height = this.canvas.height * 1.5;
    this.stadiumRect.x = (this.canvas.width - this.stadiumRect.width) / 2;
    this.stadiumRect.y = (this.canvas.height - this.stadiumRect.height) / 2;
    
    // Initialize goal properties - exact match to original
    this.goalOverlap = this.fieldRect.height * 0.025;
    this.goalWidth = this.fieldRect.width * 0.35;
    this.goalDepth = this.fieldRect.width * 0.2;
    this.goalMouth.left = this.fieldRect.x + (this.fieldRect.width - this.goalWidth) / 2;
    this.goalMouth.right = this.goalMouth.left + this.goalWidth;
  }

  private loadAssets() {
    this.loadGameTitleImage();
    this.loadFarcadeCupButtonImage();
    this.loadStartScreenBackgroundImage();
    this.loadStadiumBackgroundImage();
    this.loadBallSpriteFrames();
    this.loadBoostSprite();
    this.loadHeadlightSprite();
    this.loadBoostButtonIconSprite();
    this.loadCountdownImages();
    this.loadGoalCelebrationImage();
    this.loadYouWinImage();
    this.loadYouLoseImage();
    this.loadMultiplayersTextImage();
    this.loadCarImages();
  }

  private loadGameTitleImage() {
    this.gameTitleImage = new Image();
    this.gameTitleImage.onload = () => {
      console.log('Game title image loaded');
      this.drawGame();
    };
    this.gameTitleImage.onerror = () => {
      console.log('Game title image failed to load');
    };
    this.gameTitleImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/farleague1-L79weRxN6JJMbKoenMM6lj0pjqb9kJ.png?C2Gn";
  }

  private loadFarcadeCupButtonImage() {
    this.farcadeCupButtonImage = new Image();
    this.farcadeCupButtonImage.onload = () => {
      console.log('Cup button image loaded');
      this.drawGame();
    };
    this.farcadeCupButtonImage.onerror = () => {
      console.log('Cup button image failed to load');
    };
    this.farcadeCupButtonImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/farcadecup1-p3mSJiB8s210V3Bt036gpq2Kg9ZYUd.png?wCWS";
  }

  private loadStartScreenBackgroundImage() {
    this.startScreenBgImage = new Image();
    this.startScreenBgImage.onload = () => {
      console.log('Start screen background loaded');
      this.drawGame();
    };
    this.startScreenBgImage.onerror = () => {
      console.log('Start screen background failed to load');
    };
    this.startScreenBgImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/start%20screen-F8VAV7J1tvSJo2cotJoWy9sArIQKhV.png?O7bx";
  }

  private loadStadiumBackgroundImage() {
    this.stadiumBackgroundImage = new Image();
    this.stadiumBackgroundImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/Stadium2-ahkXEyP35cXIYKW5Mh5qtkzC0tWoHU.png?sUXO";
  }

  private loadBallSpriteFrames() {
    const ballFramePaths = [
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/Ball1-3CoQpQXQXPNsTtZa7Kw3PfMCJPgIO7.png?P8BL",
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/ball2-0fUQKW9v6NpUUwLMmxVPYCpb2YL6k0.png?IHi1",
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/ball3-hSDOMAemOKmpHgC5AFwR7krenuyH3W.png?KNxj",
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/ball4-7QpqMfhlXg3dXdwrQ8Y7hWFS7OKnBd.png?2dri",
    ];
    
    this.ballSpriteFrames = new Array(this.NUM_BALL_FRAMES);
    ballFramePaths.forEach((path, index) => {
      const img = new Image();
      img.onload = () => {
        this.ballSpriteFrames[index] = img;
      };
      img.src = path;
    });
  }

  private loadBoostSprite() {
    this.boostSpriteImage = new Image();
    this.boostSpriteImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/turbo-GtcR8xDlZPEIOeiGuzVN84plpHprI0.png?uESz";
  }

  private loadHeadlightSprite() {
    this.headlightSprite = new Image();
    this.headlightSprite.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/headlight-8J5K9L2mN3pQ4rS5tU6vW7xY8zA9bC.png?dEfG";
  }

  private loadBoostButtonIconSprite() {
    this.boostButtonIconSprite = new Image();
    this.boostButtonIconSprite.onload = () => {
      const boostButtonImageElement = document.getElementById('boostButtonImageIcon') as HTMLImageElement;
      if (boostButtonImageElement) {
        boostButtonImageElement.src = this.boostButtonIconSprite!.src;
        boostButtonImageElement.style.display = "block";
      }
    };
    this.boostButtonIconSprite.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/boost-GCxil2u3mC78Y1urFSzGnlRt5bNRTf.png?XyAX";
  }

  private loadCountdownImages() {
    const countdownImagePaths = {
      3: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/33-K0sI3EGjXZPbv67Ju5TzDJyuiOWiVb.png?OY2P",
      2: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/22-EcHGcAu2BWoAEtp3SobkRD8Rf37uJW.png?kFbz",
      1: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/11-n8FSzKHCOuQXW1RzEJCjRKp7tyqSbD.png?FF2k",
      GO: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/GOGO-rT4mgTxu87NdLmT8WjpETQoqrjfa2B.png?ROpT",
    };

    // Load countdown image 3
    this.countdownImage3 = new Image();
    this.countdownImage3.onload = () => {
      console.log("Countdown image '3' loaded.");
    };
    this.countdownImage3.onerror = () => {
      console.error("Error loading countdown image '3'.");
    };
    this.countdownImage3.src = countdownImagePaths["3"];

    // Load countdown image 2
    this.countdownImage2 = new Image();
    this.countdownImage2.onload = () => {
      console.log("Countdown image '2' loaded.");
    };
    this.countdownImage2.onerror = () => {
      console.error("Error loading countdown image '2'.");
    };
    this.countdownImage2.src = countdownImagePaths["2"];

    // Load countdown image 1
    this.countdownImage1 = new Image();
    this.countdownImage1.onload = () => {
      console.log("Countdown image '1' loaded.");
    };
    this.countdownImage1.onerror = () => {
      console.error("Error loading countdown image '1'.");
    };
    this.countdownImage1.src = countdownImagePaths["1"];

    // Load countdown image GO
    this.countdownImageGO = new Image();
    this.countdownImageGO.onload = () => {
      console.log("Countdown image 'GO' loaded.");
    };
    this.countdownImageGO.onerror = () => {
      console.error("Error loading countdown image 'GO'.");
    };
    this.countdownImageGO.src = countdownImagePaths["GO"];

    // Also load into the general countdownImages object
    Object.entries(countdownImagePaths).forEach(([key, path]) => {
      const img = new Image();
      img.src = path;
      this.countdownImages[key] = img;
    });
  }

  private loadGoalCelebrationImage() {
    this.goalCelebrationImage = new Image();
    this.goalCelebrationImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/goal-celebration.png";
  }

  private loadYouWinImage() {
    this.youWinImage = new Image();
    this.youWinImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/you-win.png";
  }

  private loadYouLoseImage() {
    this.youLoseImage = new Image();
    this.youLoseImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/you-lose.png";
  }

  private loadMultiplayersTextImage() {
    this.multiplayersTextImage = new Image();
    this.multiplayersTextImage.onload = () => {
      console.log('Multiplayers text image loaded');
      this.drawGame();
    };
    this.multiplayersTextImage.onerror = () => {
      console.log('Multiplayers text image failed to load');
    };
    this.multiplayersTextImage.src = "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/rlluG1PQxBNw/Multiplayers1-nOAwqBjpFA5LLaNJY8a3uiJr7dyWkq.png?06JQ";
  }

  private loadCarImages() {
    CAR_TYPES.forEach((carType, index) => {
      const img = new Image();
      img.onload = () => {
        console.log(`Car ${index + 1} (${carType.name}) image loaded`);
        this.drawGame();
      };
      img.onerror = () => {
        console.log(`Car ${index + 1} (${carType.name}) image failed to load`);
      };
      img.src = carType.spritePath;
      (carType as any).image = img;
    });
  }

  private drawGame() {
    this.ctx.globalAlpha = 1.0;
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.gameState === "START_SCREEN") {
      this.drawStartScreen();
    } else if (this.gameState === "CAR_SELECTION") {
      this.drawCarSelectionScreen();
    } else if (this.gameState === "COUNTDOWN") {
      this.drawCountdownScreen();
    } else if (this.gameState === "PLAYING") {
      this.drawPlayingScreen();
    } else if (this.gameState === "CELEBRATING_GOAL") {
      this.drawPlayingScreen();
    }
  }

  private drawStartScreen() {
    this.ctx.save();
    
    // Draw background - exact match to original
    if (this.startScreenBgImage && this.startScreenBgImage.complete && this.startScreenBgImage.naturalHeight !== 0) {
      this.ctx.drawImage(this.startScreenBgImage, 0, 0, this.canvas.width, this.canvas.height);
    }

    // Draw game title - exact match to original
    if (this.gameTitleImage && this.gameTitleImage.complete && this.gameTitleImage.naturalHeight !== 0) {
      const titleImageAspectRatio = this.gameTitleImage.naturalWidth / this.gameTitleImage.naturalHeight;
      let titleImageHeight = this.canvas.height * 0.3;
      let titleImageWidth = titleImageHeight * titleImageAspectRatio;

      if (titleImageWidth > this.canvas.width * 0.8) {
        titleImageWidth = this.canvas.width * 0.8;
        titleImageHeight = titleImageWidth / titleImageAspectRatio;
      }

      const titleImageX = this.canvas.width / 2 - titleImageWidth / 2;
      const titleImageY = this.canvas.height * 0.2 - titleImageHeight / 2;

      this.ctx.drawImage(this.gameTitleImage, titleImageX, titleImageY, titleImageWidth, titleImageHeight);
    }

    // Draw cup button - exact match to original
    if (this.farcadeCupButtonImage && this.farcadeCupButtonImage.complete && this.farcadeCupButtonImage.naturalHeight !== 0) {
      let baseFcButtonWidth = this.canvas.height * 0.25;
      let baseFcButtonHeight = this.farcadeCupButtonImage.naturalHeight * (baseFcButtonWidth / this.farcadeCupButtonImage.naturalWidth);
      const maxFcButtonWidth = this.canvas.width * 0.6;
      
      if (baseFcButtonWidth > maxFcButtonWidth) {
        baseFcButtonWidth = maxFcButtonWidth;
        baseFcButtonHeight = baseFcButtonWidth / (this.farcadeCupButtonImage.naturalWidth / this.farcadeCupButtonImage.naturalHeight);
      }
      
      const baseFcButtonX = this.canvas.width / 2 - baseFcButtonWidth / 2;
      const baseFcButtonY = this.canvas.height * 0.5 - baseFcButtonHeight / 2;

      let drawX = baseFcButtonX;
      let drawY = baseFcButtonY;
      let drawWidth = baseFcButtonWidth;
      let drawHeight = baseFcButtonHeight;

      if (this.isFarcadeCupButtonPressed) {
        drawWidth = baseFcButtonWidth * this.pressScale;
        drawHeight = baseFcButtonHeight * this.pressScale;
        drawX = baseFcButtonX + (baseFcButtonWidth - drawWidth) / 2;
        drawY = baseFcButtonY + (baseFcButtonHeight - drawHeight) / 2;
      }

      this.ctx.drawImage(this.farcadeCupButtonImage, drawX, drawY, drawWidth, drawHeight);

      this.playCupButtonRect = {
        x: baseFcButtonX,
        y: baseFcButtonY,
        width: baseFcButtonWidth,
        height: baseFcButtonHeight,
      };

      // Draw multiplayers text - exact match to original
      if (this.multiplayersTextImage && this.multiplayersTextImage.complete && this.multiplayersTextImage.naturalHeight !== 0) {
        const paddingBelowFcButton = this.canvas.height * 0.01;

        let mpImageWidth = this.canvas.height * 0.25;
        let mpImageHeight = this.multiplayersTextImage.naturalHeight * (mpImageWidth / this.multiplayersTextImage.naturalWidth);

        const maxMpImageWidth = this.canvas.width * 0.5;
        if (mpImageWidth > maxMpImageWidth) {
          mpImageWidth = maxMpImageWidth;
          mpImageHeight = mpImageWidth / (this.multiplayersTextImage.naturalWidth / this.multiplayersTextImage.naturalHeight);
        }

        const mpImageX = this.canvas.width / 2 - mpImageWidth / 2;
        const mpImageY = baseFcButtonY + baseFcButtonHeight + paddingBelowFcButton;

        this.ctx.drawImage(this.multiplayersTextImage, mpImageX, mpImageY, mpImageWidth, mpImageHeight);
      }
    }
    
    this.ctx.restore();
  }

  private drawCarSelectionScreen() {
    this.ctx.save();

    // Draw background with blur effect - exact match to original
    if (this.startScreenBgImage && this.startScreenBgImage.complete && this.startScreenBgImage.naturalHeight !== 0) {
      this.ctx.filter = "blur(4px)";
      this.ctx.drawImage(this.startScreenBgImage, 0, 0, this.canvas.width, this.canvas.height);
      this.ctx.filter = "none";
    }

    // Draw overlay
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw title - exact match to original
    const titleFontSize = Math.min(this.canvas.width, this.canvas.height) * 0.08;
    this.ctx.font = `bold ${titleFontSize}px "Arial Black", Gadget, sans-serif`;
    this.ctx.fillStyle = "#ecf0f1";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    const titleText = "SELECT YOUR CAR";
    const titleBaselineY = this.canvas.height * 0.18;
    this.ctx.fillText(titleText, this.canvas.width / 2, titleBaselineY);
    const titleBottomMargin = titleFontSize * 0.5 + this.canvas.height * 0.05;

    // Calculate grid layout - exact match to original
    const numCols = 2;
    const totalCars = CAR_TYPES.length;
    const numRows = Math.ceil(totalCars / numCols);

    const screenPaddingHorizontal = this.canvas.width * 0.08;
    const areaForGridStartY = titleBaselineY + titleBottomMargin;
    const canvasBottomMargin = this.canvas.height * 0.05;
    const availableGridHeight = this.canvas.height - areaForGridStartY - canvasBottomMargin;
    const availableGridWidth = this.canvas.width - 2 * screenPaddingHorizontal;
    const gapBetweenItemsHorizontal = availableGridWidth * (availableGridHeight < availableGridWidth * (numRows / numCols) * 0.5 ? 0.05 : 0.1);

    let itemHeight = (availableGridHeight - (numRows - 1) * (availableGridHeight * 0.08)) / numRows;
    let itemWidth = (availableGridWidth - (numCols - 1) * gapBetweenItemsHorizontal) / numCols;

    const preferredItemSize = Math.min(itemWidth, itemHeight);
    itemWidth = preferredItemSize;
    itemHeight = preferredItemSize;

    const gapBetweenItemsVertical = itemHeight * 0.2;
    const totalGridContentHeight = numRows * itemHeight + (numRows > 1 ? numRows - 1 : 0) * gapBetweenItemsVertical;

    let gridActualDrawingStartY;
    if (totalGridContentHeight < availableGridHeight) {
      gridActualDrawingStartY = areaForGridStartY + (availableGridHeight - totalGridContentHeight) / 2;
    } else {
      gridActualDrawingStartY = areaForGridStartY;
    }

    const totalGridWidthActuallyUsed = numCols * itemWidth + (numCols > 1 ? (numCols - 1) * gapBetweenItemsHorizontal : 0);
    const gridStartX = (this.canvas.width - totalGridWidthActuallyUsed) / 2;

    this.carSelectionRects = [];

    // Debug layout calculations
    console.log('Car selection layout:', {
      numCols,
      numRows,
      itemWidth,
      itemHeight,
      gapBetweenItemsHorizontal,
      gapBetweenItemsVertical,
      gridStartX,
      gridActualDrawingStartY
    });

    CAR_TYPES.forEach((car, index) => {
      const col = index % numCols;
      const row = Math.floor(index / numCols);

      const baseRectX = gridStartX + col * (itemWidth + gapBetweenItemsHorizontal);
      const baseRectY = gridActualDrawingStartY + row * (itemHeight + gapBetweenItemsVertical);

      this.carSelectionRects[index] = {
        x: baseRectX,
        y: baseRectY,
        width: itemWidth,
        height: itemHeight,
        carData: car,
      };

      let currentDrawX = baseRectX;
      let currentDrawY = baseRectY;
      let currentDrawWidth = itemWidth;
      let currentDrawHeight = itemHeight;
      const borderRadius = Math.min(itemWidth, itemHeight) * 0.15;

      if (index === this.pressedCarRectIndex) {
        currentDrawWidth = itemWidth * this.pressScale;
        currentDrawHeight = itemHeight * this.pressScale;
        currentDrawX = baseRectX + (itemWidth - currentDrawWidth) / 2;
        currentDrawY = baseRectY + (itemHeight - currentDrawHeight) / 2;
      }

      // Draw car selection box - exact match to original
      const buttonBgColor = "rgba(70, 90, 110, 0.6)";
      const buttonBorderColor = index === this.pressedCarRectIndex ? "#FFFFFF" : car.color;
      const buttonLineWidth = index === this.pressedCarRectIndex ? 4 : 2;

      if (currentDrawWidth > 0 && currentDrawHeight > 0) {
        this.drawRoundedRect(currentDrawX, currentDrawY, currentDrawWidth, currentDrawHeight, borderRadius, buttonBgColor, buttonBorderColor, buttonLineWidth);
      }

      // Draw car image - exact match to original
      const contentPadding = currentDrawWidth * 0.15;
      const imageAvailableWidth = currentDrawWidth - 2 * contentPadding;
      const imageAvailableHeight = currentDrawHeight - 2 * contentPadding;

      if ((car as any).image && (car as any).image.complete && (car as any).image.naturalHeight !== 0 && imageAvailableWidth > 1 && imageAvailableHeight > 1) {
        const imgAspectRatio = (car as any).image.naturalWidth / (car as any).image.naturalHeight;
        let imgRenderWidth = imageAvailableWidth;
        let imgRenderHeight = imgRenderWidth / imgAspectRatio;

        if (imgRenderHeight > imageAvailableHeight) {
          imgRenderHeight = imageAvailableHeight;
          imgRenderWidth = imgRenderHeight * imgAspectRatio;
        }
        if (imgRenderWidth > imageAvailableWidth) {
          imgRenderWidth = imageAvailableWidth;
          imgRenderHeight = imgRenderWidth / imgAspectRatio;
        }

        const imgRenderX = currentDrawX + contentPadding + (imageAvailableWidth - imgRenderWidth) / 2;
        const imgRenderY = currentDrawY + contentPadding + (imageAvailableHeight - imgRenderHeight) / 2;

        if (imgRenderWidth > 0 && imgRenderHeight > 0) {
          this.ctx.drawImage((car as any).image, imgRenderX, imgRenderY, imgRenderWidth, imgRenderHeight);
        }
      }
    });

    this.ctx.restore();
  }

  private drawCountdownScreen() {
    // Draw the playing screen background during countdown
    this.drawPlayingScreen();
    
    // Draw countdown image if available
    if (this.currentCountdownDisplayImage && this.currentCountdownDisplayImage.complete && this.currentCountdownDisplayImage.naturalWidth > 0) {
      const imgAspectRatio = this.currentCountdownDisplayImage.naturalWidth / this.currentCountdownDisplayImage.naturalHeight;
      
      // Define preferred size for the countdown image (25% of canvas height)
      let imgHeight = this.canvas.height * 0.25;
      let imgWidth = imgHeight * imgAspectRatio;
      
      // Limit max width to prevent image from being too wide
      const maxImgWidth = this.canvas.width * 0.5;
      if (imgWidth > maxImgWidth) {
        imgWidth = maxImgWidth;
        imgHeight = imgWidth / imgAspectRatio;
      }
      
      const imgX = this.canvas.width / 2 - imgWidth / 2;
      const imgY = this.canvas.height / 2 - imgHeight / 2;
      
      this.ctx.drawImage(this.currentCountdownDisplayImage, imgX, imgY, imgWidth, imgHeight);
    }
  }

  private drawPlayingScreen() {
    // Draw UI elements first (score, timer, etc.)
    this.drawGameUI();
    
    // Set up camera system - exact match to original
    this.ctx.save();
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
    if (this.currentCameraScale !== 0) {
      this.ctx.scale(this.currentCameraScale, this.currentCameraScale);
    } else {
      this.ctx.scale(this.NORMAL_SCALE_LEVEL, this.NORMAL_SCALE_LEVEL);
    }
    this.ctx.translate(-this.cameraFocusX, -this.cameraFocusY);

    // Draw stadium background - exact match to original
    if (this.stadiumBackgroundImage && this.stadiumBackgroundImage.complete && this.stadiumBackgroundImage.naturalHeight !== 0) {
      this.ctx.drawImage(this.stadiumBackgroundImage, this.stadiumRect.x, this.stadiumRect.y, this.stadiumRect.width, this.stadiumRect.height);
    }
    
    this.ctx.globalAlpha = 1.0;

    // Draw ball
    if (this.ball && this.ballSpriteFrames[this.currentBallFrameIndex] && this.ballSpriteFrames[this.currentBallFrameIndex].complete) {
      const ballDiameter = this.ball.radius * 2;
      this.ctx.drawImage(this.ballSpriteFrames[this.currentBallFrameIndex], this.ball.x - this.ball.radius, this.ball.y - this.ball.radius, ballDiameter, ballDiameter);
    }

    // Draw player car
    if (this.playerCar && this.playerCar.carDetails) {
      this.ctx.save();
      this.ctx.translate(this.playerCar.x, this.playerCar.y);
      this.ctx.rotate(this.playerCar.angle + Math.PI / 2);
      if (this.playerCar.carDetails.image && this.playerCar.carDetails.image.complete && this.playerCar.carDetails.image.naturalHeight !== 0) {
        const carImg = this.playerCar.carDetails.image;
        this.ctx.drawImage(carImg, -this.playerCar.width / 2, -this.playerCar.height / 2, this.playerCar.width, this.playerCar.height);
      }
      this.ctx.restore();
    }

    // Draw AI car
    if (this.aiCar && this.aiCar.carDetails) {
      this.ctx.save();
      this.ctx.translate(this.aiCar.x, this.aiCar.y);
      this.ctx.rotate(this.aiCar.angle + Math.PI / 2);
      if (this.aiCar.carDetails.image && this.aiCar.carDetails.image.complete && this.aiCar.carDetails.image.naturalHeight !== 0) {
        const carImg = this.aiCar.carDetails.image;
        this.ctx.drawImage(carImg, -this.aiCar.width / 2, -this.aiCar.height / 2, this.aiCar.width, this.aiCar.height);
      }
      this.ctx.restore();
    }

    this.ctx.restore();
  }
  
  private drawGameUI() {
    // Draw score
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`${this.aiScore} - ${this.playerScore}`, this.canvas.width / 2, 60);

    // Draw timer
    const minutes = Math.floor(this.currentMatchTimeSeconds / 60);
    const seconds = Math.floor(this.currentMatchTimeSeconds % 60);
    const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    this.ctx.fillText(timeString, this.canvas.width / 2, 120);

    // Draw tournament stage
    this.ctx.font = 'bold 24px Arial';
    this.ctx.fillText(this.currentTournamentStage, this.canvas.width / 2, 160);
  }

  private drawRoundedRect(x: number, y: number, width: number, height: number, radius: number, fillStyle?: string, strokeStyle?: string, lineWidth?: number) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + radius, y);
    this.ctx.lineTo(x + width - radius, y);
    this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    this.ctx.lineTo(x + width, y + height - radius);
    this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    this.ctx.lineTo(x + radius, y + height);
    this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    this.ctx.lineTo(x, y + radius);
    this.ctx.quadraticCurveTo(x, y, x + radius, y);
    this.ctx.closePath();

    if (fillStyle) {
      this.ctx.fillStyle = fillStyle;
      this.ctx.fill();
    }

    if (strokeStyle) {
      this.ctx.strokeStyle = strokeStyle;
      this.ctx.lineWidth = lineWidth || 1;
      this.ctx.stroke();
    }
  }

  private setupEventListeners() {
    this.canvas.addEventListener('click', this.handleClick.bind(this));
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.canvas.addEventListener('mouseout', this.handleMouseOut.bind(this));
    
    // Keyboard events
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
    
    // Touch events for joystick
    this.setupJoystickEvents();
  }

  private handleClick(event: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    if (this.gameState === "START_SCREEN" && this.playCupButtonRect) {
      if (
        clickX >= this.playCupButtonRect.x &&
        clickX <= this.playCupButtonRect.x + this.playCupButtonRect.width &&
        clickY >= this.playCupButtonRect.y &&
        clickY <= this.playCupButtonRect.y + this.playCupButtonRect.height
      ) {
        this.doFarcadeCupButtonAction();
      }
    } else if (this.gameState === "CAR_SELECTION") {
      this.carSelectionRects.forEach((carRect) => {
        if (
          clickX >= carRect.x &&
          clickX <= carRect.x + carRect.width &&
          clickY >= carRect.y &&
          clickY <= carRect.y + carRect.height
        ) {
          this.selectCar(carRect.carData);
        }
      });
    }
  }

  private handleMouseDown(event: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const pressX = event.clientX - rect.left;
    const pressY = event.clientY - rect.top;

    if (this.gameState === "START_SCREEN" && this.playCupButtonRect) {
      if (
        pressX >= this.playCupButtonRect.x &&
        pressX <= this.playCupButtonRect.x + this.playCupButtonRect.width &&
        pressY >= this.playCupButtonRect.y &&
        pressY <= this.playCupButtonRect.y + this.playCupButtonRect.height
      ) {
        if (!this.isFarcadeCupButtonPressed) {
          this.isFarcadeCupButtonPressed = true;
          this.drawGame();
        }
      }
    } else if (this.gameState === "CAR_SELECTION") {
      this.carSelectionRects.forEach((carRect, index) => {
        if (
          pressX >= carRect.x &&
          pressX <= carRect.x + carRect.width &&
          pressY >= carRect.y &&
          pressY <= carRect.y + carRect.height
        ) {
          this.pressedCarRectIndex = index;
          this.drawGame();
        }
      });
    }
  }

  private handleMouseUp() {
    if (this.isFarcadeCupButtonPressed) {
      this.handleFarcadeButtonRelease();
    }
    this.pressedCarRectIndex = -1;
    this.drawGame();
  }

  private handleMouseOut(event: MouseEvent) {
    if ((event.buttons & 1) !== 1) {
      if (this.isFarcadeCupButtonPressed) {
        this.handleFarcadeButtonRelease();
      }
    }
    this.pressedCarRectIndex = -1;
    this.drawGame();
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (this.gameState !== "START_SCREEN" && this.keysPressed.hasOwnProperty(event.key)) {
      this.keysPressed[event.key] = true;
    }
    if (event.key === " " || event.key.toLowerCase() === "space") {
      this.keysPressed.Space = true;
      this.tryActivatePlayerBoost();
    }
  }

  private handleKeyUp(event: KeyboardEvent) {
    if (this.gameState !== "START_SCREEN" && this.keysPressed.hasOwnProperty(event.key)) {
      this.keysPressed[event.key] = false;
    }
    if (event.key === " " || event.key.toLowerCase() === "space") {
      this.keysPressed.Space = false;
    }
  }

  private setupJoystickEvents() {
    const joystickContainer = document.getElementById('joystickContainer');
    const joystickKnob = document.getElementById('joystickKnob');
    const boostButton = document.getElementById('boostButton');

    if (!joystickContainer || !joystickKnob || !boostButton) return;

    // Touch events for joystick
    joystickContainer.addEventListener('touchstart', this.handleJoystickTouchStart.bind(this), { passive: false });
    joystickContainer.addEventListener('touchmove', this.handleJoystickTouchMove.bind(this), { passive: false });
    joystickContainer.addEventListener('touchend', this.handleJoystickTouchEnd.bind(this), { passive: false });

    // Touch events for boost button
    boostButton.addEventListener('touchstart', this.handleBoostButtonTouchStart.bind(this), { passive: false });
    boostButton.addEventListener('touchend', this.handleBoostButtonTouchEnd.bind(this), { passive: false });
  }

  private handleJoystickTouchStart(event: TouchEvent) {
    const touch = event.touches[0];
    this.joystickActive = true;
    this.joystickTouchId = touch.identifier;
    
    const joystickKnob = document.getElementById('joystickKnob');
    if (joystickKnob) {
      joystickKnob.style.cursor = "grabbing";
    }
    
    this.updateJoystickDimensions();
    this.updateJoystickPosition(touch.clientX, touch.clientY);
  }

  private handleJoystickTouchMove(event: TouchEvent) {
    if (!this.joystickActive) return;
    
    for (let i = 0; i < event.touches.length; i++) {
      const touch = event.touches[i];
      if (touch.identifier === this.joystickTouchId) {
        event.preventDefault();
        this.updateJoystickPosition(touch.clientX, touch.clientY);
        break;
      }
    }
  }

  private handleJoystickTouchEnd(event: TouchEvent) {
    for (let i = 0; i < event.changedTouches.length; i++) {
      const touch = event.changedTouches[i];
      if (touch.identifier === this.joystickTouchId) {
        this.joystickActive = false;
        this.joystickTouchId = null;
        
        const joystickKnob = document.getElementById('joystickKnob');
        if (joystickKnob) {
          joystickKnob.style.cursor = "grab";
          joystickKnob.style.transform = `translate(0px, 0px)`;
        }
        
        this.keysPressed.ArrowUp = false;
        this.keysPressed.ArrowDown = false;
        this.keysPressed.ArrowLeft = false;
        this.keysPressed.ArrowRight = false;
        break;
      }
    }
  }

  private handleBoostButtonTouchStart(event: TouchEvent) {
    const touch = event.touches[0];
    this.tryActivatePlayerBoost();
  }

  private handleBoostButtonTouchEnd(_event: TouchEvent) {
    // Boost button touch end handling if needed
  }

  private updateJoystickDimensions() {
    const joystickContainer = document.getElementById('joystickContainer');
    const joystickKnob = document.getElementById('joystickKnob');
    
    if (!joystickContainer || !joystickKnob) return;
    
    this.joystickRadius = joystickContainer.offsetWidth / 2;
    this.knobRadius = joystickKnob.offsetWidth / 2;
    
    const joystickRect = joystickContainer.getBoundingClientRect();
    this.joystickKnobCenterX = joystickRect.left + this.joystickRadius;
    this.joystickKnobCenterY = joystickRect.top + this.joystickRadius;
  }

  private updateJoystickPosition(currentX: number, currentY: number) {
    let deltaX = currentX - this.joystickKnobCenterX;
    let deltaY = currentY - this.joystickKnobCenterY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const angle = Math.atan2(deltaY, deltaX);
    const maxDistance = this.joystickRadius - this.knobRadius;
    
    if (distance > maxDistance) {
      deltaX = Math.cos(angle) * maxDistance;
      deltaY = Math.sin(angle) * maxDistance;
    }
    
    const joystickKnob = document.getElementById('joystickKnob');
    if (joystickKnob) {
      joystickKnob.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    }
    
    // Reset all keys
    this.keysPressed.ArrowUp = false;
    this.keysPressed.ArrowDown = false;
    this.keysPressed.ArrowLeft = false;
    this.keysPressed.ArrowRight = false;
    
    const deadZone = this.joystickRadius * 0.2;
    if (distance < deadZone) return;
    
    const pi = Math.PI;
    if (angle > -pi / 8 && angle <= pi / 8) this.keysPressed.ArrowRight = true;
    else if (angle > pi / 8 && angle <= (3 * pi) / 8) {
      this.keysPressed.ArrowDown = true;
      this.keysPressed.ArrowRight = true;
    } else if (angle > (3 * pi) / 8 && angle <= (5 * pi) / 8) this.keysPressed.ArrowDown = true;
    else if (angle > (5 * pi) / 8 && angle <= (7 * pi) / 8) {
      this.keysPressed.ArrowDown = true;
      this.keysPressed.ArrowLeft = true;
    } else if (angle > (7 * pi) / 8 || angle <= (-7 * pi) / 8) this.keysPressed.ArrowLeft = true;
    else if (angle > (-7 * pi) / 8 && angle <= (-5 * pi) / 8) {
      this.keysPressed.ArrowUp = true;
      this.keysPressed.ArrowLeft = true;
    } else if (angle > (-5 * pi) / 8 && angle <= (-3 * pi) / 8) this.keysPressed.ArrowUp = true;
    else if (angle > (-3 * pi) / 8 && angle <= -pi / 8) {
      this.keysPressed.ArrowUp = true;
      this.keysPressed.ArrowRight = true;
    }
  }

  private tryActivatePlayerBoost() {
    // Boost activation logic - placeholder for now
    console.log('Boost activated!');
  }

  private checkGoal(): boolean {
    if (!this.ball) return false;
    
    const goalLineThickness = this.goalOverlap / 4;
    const aiGoalBoundary = this.fieldRect.y + this.goalOverlap - goalLineThickness;
    
    // Check if player scored (ball in AI goal)
    if (this.ball.y + this.ball.radius < aiGoalBoundary && 
        this.ball.x > this.goalMouth.left && 
        this.ball.x < this.goalMouth.right) {
      if (this.gameState === "PLAYING") {
        this.playerScore++;
        this.handleGoalScored();
        return true;
      }
    }
    
    // Check if AI scored (ball in player goal)
    const playerGoalBoundary = this.fieldRect.y + this.fieldRect.height - this.goalOverlap + goalLineThickness;
    if (this.ball.y - this.ball.radius > playerGoalBoundary && 
        this.ball.x > this.goalMouth.left && 
        this.ball.x < this.goalMouth.right) {
      if (this.gameState === "PLAYING") {
        this.aiScore++;
        this.handleGoalScored();
        return true;
      }
    }
    
    return false;
  }

  private handleGoalScored() {
    console.log(`Goal scored! Player: ${this.playerScore}, AI: ${this.aiScore}`);
    this.gameState = "CELEBRATING_GOAL";
    
    // Stop all movement
    if (this.playerCar) {
      this.playerCar.dx = 0;
      this.playerCar.dy = 0;
    }
    if (this.aiCar) {
      this.aiCar.dx = 0;
      this.aiCar.dy = 0;
    }
    if (this.ball) {
      this.ball.dx = 0;
      this.ball.dy = 0;
    }
    
    // After celebration, reset and start new match
    setTimeout(() => {
      this.resetGameElements(false);
      this.startCountdown();
    }, 2000);
  }

  private resetGameElements(fullReset: boolean = false) {
    // Reset ball position - exact match to original
    if (this.ball) {
      this.ball.x = this.fieldRect.x + this.fieldRect.width / 2;
      this.ball.y = this.fieldRect.y + this.fieldRect.height / 2;
      this.ball.dx = 0;
      this.ball.dy = 0;
    }
    
    // Reset player car position - exact match to original
    if (this.playerCar) {
      this.playerCar.x = this.fieldRect.x + this.fieldRect.width - this.fieldRect.width * 0.25;
      this.playerCar.y = this.fieldRect.y + this.fieldRect.height - this.fieldRect.height * 0.25;
      this.playerCar.dx = 0;
      this.playerCar.dy = 0;
      this.playerCar.angle = (-3 * Math.PI) / 4;
      this.playerCar.targetAngle = (-3 * Math.PI) / 4;
    }
    
    // Reset AI car position - exact match to original
    if (this.aiCar) {
      this.aiCar.x = this.fieldRect.x + this.fieldRect.width * 0.25;
      this.aiCar.y = this.fieldRect.y + this.fieldRect.height * 0.25;
      this.aiCar.dx = 0;
      this.aiCar.dy = 0;
      this.aiCar.angle = Math.PI / 4;
      this.aiCar.targetAngle = Math.PI / 4;
      this.aiCar.state = "GETTING_BALL";
      this.aiCar.lastDecisionTime = 0;
    }
    
    if (fullReset) {
      this.playerScore = 0;
      this.aiScore = 0;
      this.currentMatchTimeSeconds = this.MATCH_TIME_TOTAL_SECONDS;
    }
  }

  private startCountdown() {
    console.log('Starting countdown...');
    this.gameState = "COUNTDOWN";
    
    // Set initial countdown image
    this.currentCountdownDisplayImage = this.countdownImage3;
    
    // Set camera to initial zoom level
    this.currentCameraScale = this.INITIAL_ZOOM_LEVEL;
    
    // Set camera focus to field center
    if (this.fieldRect.width > 0) {
      this.cameraFocusX = this.fieldRect.x + this.fieldRect.width / 2;
      this.cameraFocusY = this.fieldRect.y + this.fieldRect.height / 2;
    }
    
    // Start countdown sequence
    setTimeout(() => {
      if (this.gameState !== "COUNTDOWN") return;
      this.currentCountdownDisplayImage = this.countdownImage2;
      
      setTimeout(() => {
        if (this.gameState !== "COUNTDOWN") return;
        this.currentCountdownDisplayImage = this.countdownImage1;
        
        setTimeout(() => {
          if (this.gameState !== "COUNTDOWN") return;
          this.currentCountdownDisplayImage = this.countdownImageGO;
          
          setTimeout(() => {
            if (this.gameState !== "COUNTDOWN") return;
            this.currentCountdownDisplayImage = null;
            this.gameState = "PLAYING";
            console.log('Game started!');
          }, 1000); // GO image for 1 second
        }, 1000); // 1 image for 1 second
      }, 1000); // 2 image for 1 second
    }, 1000); // 3 image for 1 second
  }

  private doFarcadeCupButtonAction() {
    if (this.gameState === "START_SCREEN") {
      console.log('Starting car selection...');
      this.gameState = "CAR_SELECTION";
      this.currentTournamentScore = 0;
      this.playerSelectedCar = null;
      this.currentTournamentStage = TOURNAMENT_STAGES.NONE;
      this.carSelectionRects = [];
    }
  }

  private selectCar(carData: typeof CAR_TYPES[0]) {
    console.log('Car selected:', carData.name);
    this.playerSelectedCar = carData;
    this.currentTournamentStage = TOURNAMENT_STAGES.QUARTER_FINAL;
    this.playerScore = 0;
    this.aiScore = 0;
    this.currentMatchTimeSeconds = this.MATCH_TIME_TOTAL_SECONDS;
    
    // Initialize game objects
    this.initializeGameObjects();
    
    // Start countdown instead of going directly to playing
    this.startCountdown();
  }
  
  private initializeGameObjects() {
    // Initialize ball - exact match to original
    this.ball = {
      x: this.fieldRect.x + this.fieldRect.width / 2,
      y: this.fieldRect.y + this.fieldRect.height / 2,
      radius: this.fieldRect.width * 0.035, // Exact match to original
      dx: 0,
      dy: 0,
      mass: 1 // Add mass for collision
    };
    
    // Initialize player car - exact match to original
    this.playerCar = {
      x: this.fieldRect.x + this.fieldRect.width - this.fieldRect.width * 0.25,
      y: this.fieldRect.y + this.fieldRect.height - this.fieldRect.height * 0.25,
      width: this.fieldRect.width * 0.045, // Exact match to original
      height: this.fieldRect.width * 0.072, // Exact match to original
      angle: (-3 * Math.PI) / 4, // Exact match to original
      targetAngle: (-3 * Math.PI) / 4, // Add target angle
      dx: 0,
      dy: 0,
      speed: 2.5, // Exact match to original
      baseSpeed: 2.5, // Exact match to original
      turnSpeed: 0.1, // Exact match to original
      accelerationFactor: 0.1, // Exact match to original
      baseAccelerationFactor: 0.1, // Exact match to original
      frictionFactor: 0.9, // Exact match to original
      mass: 10, // Add mass for collision
      carDetails: this.playerSelectedCar,
      isBoostingVisual: false,
      initialXSet: true
    };
    
    // Initialize AI car - exact match to original
    this.aiCar = {
      x: this.fieldRect.x + this.fieldRect.width * 0.25,
      y: this.fieldRect.y + this.fieldRect.height * 0.25,
      width: this.fieldRect.width * 0.045, // Exact match to original
      height: this.fieldRect.width * 0.072, // Exact match to original
      angle: Math.PI / 4, // Exact match to original
      targetAngle: Math.PI / 4, // Add target angle
      dx: 0,
      dy: 0,
      speed: 2.5, // Exact match to original
      baseSpeed: 2.5, // Exact match to original
      turnSpeed: 0.07, // Exact match to original
      accelerationFactor: 0.1, // Exact match to original
      baseAccelerationFactor: 0.1, // Exact match to original
      accelerationFactorNearWall: 0.03, // Add near wall acceleration
      frictionFactor: 0.9, // Exact match to original
      mass: 10, // Add mass for collision
      state: "GETTING_BALL", // Add AI state
      lastDecisionTime: 0, // Add decision timing
      currentDecisionDelay: 0.2, // Add decision delay
      baseDecisionDelay: 0.2, // Add base decision delay
      carDetails: CAR_TYPES[0], // Default AI car
      isBoostingVisual: false,
      initialXSet: true
    };
    
    // Initialize camera - exact match to original
    this.cameraFocusX = this.fieldRect.x + this.fieldRect.width / 2;
    this.cameraFocusY = this.fieldRect.y + this.fieldRect.height / 2;
    this.currentCameraScale = this.NORMAL_SCALE_LEVEL;
    
    console.log('Game objects initialized:', {
      playerCar: this.playerCar,
      aiCar: this.aiCar,
      ball: this.ball,
      fieldRect: this.fieldRect,
      stadiumRect: this.stadiumRect
    });
  }

  private handleFarcadeButtonRelease() {
    const needsRedrawForVisualReset = this.isFarcadeCupButtonPressed;
    this.isFarcadeCupButtonPressed = false;

    if (needsRedrawForVisualReset && this.gameState === "START_SCREEN") {
      this.drawGame();
    }
  }

  private startGameLoop() {
    const gameLoop = (currentTime: number) => {
      const deltaTime = currentTime - this.lastTime;
      this.lastTime = currentTime;
      const cappedDeltaTime = Math.min(deltaTime, 50);
      this.deltaTimeFactor = cappedDeltaTime / this.TARGET_DELTA_TIME_MS;

      // Update game logic
      this.update();

      // Update ball animation
      this.timeSinceLastBallFrame += deltaTime;
      if (this.timeSinceLastBallFrame >= this.BALL_ANIMATION_SPEED) {
        this.currentBallFrameIndex = (this.currentBallFrameIndex + 1) % this.NUM_BALL_FRAMES;
        this.timeSinceLastBallFrame = 0;
      }

      // Draw game
      this.drawGame();

      this.animationId = requestAnimationFrame(gameLoop);
    };

    this.animationId = requestAnimationFrame(gameLoop);
  }

  private update() {
    // Update camera system - exact match to original
    this.updateCameraAndFocus();
    
    // Game update logic here
    if (this.gameState === "PLAYING") {
      // Update match timer
      if (this.currentMatchTimeSeconds > 0) {
        this.currentMatchTimeSeconds -= (1 / 60) * this.deltaTimeFactor;
        if (this.currentMatchTimeSeconds < 0) {
          this.currentMatchTimeSeconds = 0;
        }
      }
      
      // Update player car movement - exact match to original
      this.updatePlayerCarMovement();
      
      // Update AI car movement - exact match to original
      this.updateAICar();
      
      // Update ball physics - exact match to original
      this.updateBallPhysics();
      
      // Check for goals - exact match to original
      if (this.checkGoal()) {
        return; // Goal was scored, stop updating
      }
    }
    
    // Update joystick and boost button visibility - exact match to original
    this.updateControlsVisibility();
  }
  
  private updatePlayerCarMovement() {
    if (!this.playerCar) return;
    
    // Set target angle based on keys pressed - exact match to original
    if (this.keysPressed.ArrowUp && this.keysPressed.ArrowRight) {
      this.playerCar.targetAngle = (-3 * Math.PI) / 4;
    } else if (this.keysPressed.ArrowDown && this.keysPressed.ArrowRight) {
      this.playerCar.targetAngle = Math.PI / 4;
    } else if (this.keysPressed.ArrowDown && this.keysPressed.ArrowLeft) {
      this.playerCar.targetAngle = (3 * Math.PI) / 4;
    } else if (this.keysPressed.ArrowUp) {
      this.playerCar.targetAngle = -Math.PI / 2;
    } else if (this.keysPressed.ArrowDown) {
      this.playerCar.targetAngle = Math.PI / 2;
    } else if (this.keysPressed.ArrowLeft) {
      this.playerCar.targetAngle = Math.PI;
    } else if (this.keysPressed.ArrowRight) {
      this.playerCar.targetAngle = 0;
    }
    
    // Smooth angle transition - exact match to original
    let angleDiff = this.playerCar.targetAngle - this.playerCar.angle;
    while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
    while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
    
    if (Math.abs(angleDiff) > 0.01) {
      const turnAmountThisFrame = Math.sign(angleDiff) * Math.min(this.playerCar.turnSpeed * this.deltaTimeFactor, Math.abs(angleDiff));
      this.playerCar.angle += turnAmountThisFrame;
    }
    
    this.playerCar.angle = (this.playerCar.angle + 2 * Math.PI) % (2 * Math.PI);
    
    // Apply acceleration - exact match to original
    const isPlayerGivingDirectionalInput = 
      this.keysPressed.ArrowUp || this.keysPressed.ArrowDown || 
      this.keysPressed.ArrowLeft || this.keysPressed.ArrowRight;
    
    if (isPlayerGivingDirectionalInput) {
      const accelerationMagnitudePerTargetFrame = this.playerCar.speed * this.playerCar.accelerationFactor;
      const actualAcceleration = accelerationMagnitudePerTargetFrame * this.deltaTimeFactor;
      this.playerCar.dx += Math.cos(this.playerCar.angle) * actualAcceleration;
      this.playerCar.dy += Math.sin(this.playerCar.angle) * actualAcceleration;
    }
    
    // Apply speed limit - exact match to original
    let playerSpeedVal = Math.sqrt(this.playerCar.dx ** 2 + this.playerCar.dy ** 2);
    const maxPlayerSpeed = this.playerCar.speed * 1.5;
    if (playerSpeedVal > maxPlayerSpeed) {
      this.playerCar.dx = (this.playerCar.dx / playerSpeedVal) * maxPlayerSpeed;
      this.playerCar.dy = (this.playerCar.dy / playerSpeedVal) * maxPlayerSpeed;
    }
    
    // Apply friction - exact match to original
    this.playerCar.dx *= this.playerCar.frictionFactor;
    this.playerCar.dy *= this.playerCar.frictionFactor;
    
    // Update position
    this.playerCar.x += this.playerCar.dx * this.deltaTimeFactor;
    this.playerCar.y += this.playerCar.dy * this.deltaTimeFactor;
    
    // Keep car within field bounds - exact match to original
    const carHalfWidth = this.playerCar.width / 2;
    const carHalfHeight = this.playerCar.height / 2;
    
    if (this.playerCar.x - carHalfWidth < this.fieldRect.x) {
      this.playerCar.x = this.fieldRect.x + carHalfWidth;
      this.playerCar.dx = 0;
    }
    if (this.playerCar.x + carHalfWidth > this.fieldRect.x + this.fieldRect.width) {
      this.playerCar.x = this.fieldRect.x + this.fieldRect.width - carHalfWidth;
      this.playerCar.dx = 0;
    }
    if (this.playerCar.y - carHalfHeight < this.fieldRect.y) {
      this.playerCar.y = this.fieldRect.y + carHalfHeight;
      this.playerCar.dy = 0;
    }
    if (this.playerCar.y + carHalfHeight > this.fieldRect.y + this.fieldRect.height) {
      this.playerCar.y = this.fieldRect.y + this.fieldRect.height - carHalfHeight;
      this.playerCar.dy = 0;
    }
  }
  
  private updateCameraAndFocus() {
    // Camera update logic - exact match to original
    if (this.gameState === "START_SCREEN") {
      if (this.canvas.width > 0) {
        this.cameraFocusX = this.canvas.width / 2;
        this.cameraFocusY = this.canvas.height / 2;
        this.currentCameraScale = this.NORMAL_SCALE_LEVEL;
      }
      return;
    }
    
    if (this.gameState === "COUNTDOWN") {
      // During countdown, zoom from INITIAL_ZOOM_LEVEL to NORMAL_SCALE_LEVEL
      this.currentCameraScale = this.NORMAL_SCALE_LEVEL; // For now, just use normal scale
    }
    
    if (this.fieldRect.width > 0) {
      this.cameraFocusX = this.fieldRect.x + this.fieldRect.width / 2;
      this.cameraFocusY = this.fieldRect.y + this.fieldRect.height / 2;
    }
  }

  private updateAICar() {
    if (!this.aiCar || !this.ball || !this.playerCar) return;
    
    const currentTime = performance.now() / 1000;
    const playerBallDist = Math.hypot(this.playerCar.x - this.ball.x, this.playerCar.y - this.ball.y);
    const aiBallDist = Math.hypot(this.aiCar.x - this.ball.x, this.aiCar.y - this.ball.y);
    const ballMovingToAIGoal = this.ball.dy < -0.05 && this.ball.y < this.aiCar.y + this.aiCar.height;
    
    // AI decision making - exact match to original
    if (currentTime - this.aiCar.lastDecisionTime >= this.aiCar.currentDecisionDelay) {
      this.aiCar.currentDecisionDelay = this.aiCar.baseDecisionDelay * (0.8 + Math.random() * 0.4);
      
      // Predict ball position
      const predictedBallX = this.ball.x + this.ball.dx * 0.5;
      const predictedBallY = this.ball.y + this.ball.dy * 0.5;
      
      // State machine logic - exact match to original
      if (predictedBallY < this.fieldRect.y + this.fieldRect.height * 0.4 || ballMovingToAIGoal) {
        this.aiCar.state = "DEFENDING";
      } else if (predictedBallY > this.fieldRect.y + this.fieldRect.height * 0.6) {
        this.aiCar.state = "ATTACKING";
      } else if (aiBallDist > this.fieldRect.width * 0.35) {
        this.aiCar.state = "RETURNING_TO_POSITION";
      } else {
        this.aiCar.state = "GETTING_BALL";
      }
      
      // Random state changes for unpredictability
      if (Math.random() < 0.05) {
        const randomState = Math.random();
        if (randomState < 0.5 && this.aiCar.state !== "GETTING_BALL") {
          this.aiCar.state = "GETTING_BALL";
        } else if (randomState < 0.75 && this.aiCar.state === "ATTACKING") {
          this.aiCar.state = "RETURNING_TO_POSITION";
        }
      }
      
      this.aiCar.lastDecisionTime = currentTime;
    }
    
    // Set target based on state - enhanced AI logic
    let targetX, targetY;
    const predictedBallX = this.ball.x + this.ball.dx * 0.5;
    const predictedBallY = this.ball.y + this.ball.dy * 0.5;
    
    if (this.aiCar.state === "GETTING_BALL") {
      // Intercept ball more aggressively
      const interceptTime = 0.3;
      targetX = this.ball.x + this.ball.dx * interceptTime;
      targetY = this.ball.y + this.ball.dy * interceptTime;
    } else if (this.aiCar.state === "DEFENDING") {
      // Better defensive positioning
      const ballToGoalDist = Math.hypot(predictedBallX - (this.fieldRect.x + this.fieldRect.width / 2), 
                                       predictedBallY - (this.fieldRect.y + this.goalOverlap));
      if (ballToGoalDist < this.fieldRect.width * 0.4) {
        // Ball is close to AI goal, defend aggressively
        targetX = predictedBallX;
        targetY = predictedBallY;
      } else {
        // Standard defensive position
        targetX = this.fieldRect.x + this.fieldRect.width * 0.25;
        targetY = this.fieldRect.y + this.fieldRect.height * 0.3;
      }
    } else if (this.aiCar.state === "ATTACKING") {
      // More aggressive attacking - try to score
      const playerGoalX = this.fieldRect.x + this.fieldRect.width / 2;
      const playerGoalY = this.fieldRect.y + this.fieldRect.height - this.goalOverlap;
      
      // Calculate angle to goal
      const angleToGoal = Math.atan2(playerGoalY - predictedBallY, playerGoalX - predictedBallX);
      
      // Position AI car to push ball toward goal
      const pushDistance = this.aiCar.width * 1.5;
      targetX = predictedBallX - Math.cos(angleToGoal) * pushDistance;
      targetY = predictedBallY - Math.sin(angleToGoal) * pushDistance;
      
      // Keep AI in reasonable bounds
      targetX = Math.max(this.fieldRect.x, Math.min(this.fieldRect.x + this.fieldRect.width, targetX));
      targetY = Math.max(this.fieldRect.y, Math.min(this.fieldRect.y + this.fieldRect.height, targetY));
    } else { // RETURNING_TO_POSITION
      targetX = this.fieldRect.x + this.fieldRect.width * 0.25;
      targetY = this.fieldRect.y + this.fieldRect.height * 0.4;
    }
    
    // Calculate angle to target
    const angleToTarget = Math.atan2(targetY - this.aiCar.y, targetX - this.aiCar.x);
    this.aiCar.targetAngle = angleToTarget;
    
    // Smooth angle transition - exact match to original
    let angleDiff = this.aiCar.targetAngle - this.aiCar.angle;
    while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
    while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
    
    const AI_TURNING_DEAD_ZONE = 0.05;
    if (Math.abs(angleDiff) > AI_TURNING_DEAD_ZONE) {
      const turnSpeedVariability = 0.8 + Math.random() * 0.4;
      const maxTurnThisFrame = this.aiCar.turnSpeed * turnSpeedVariability * this.deltaTimeFactor;
      const turnAmountThisFrame = Math.sign(angleDiff) * Math.min(maxTurnThisFrame, Math.abs(angleDiff));
      this.aiCar.angle += turnAmountThisFrame;
    }
    
    this.aiCar.angle = (this.aiCar.angle + 2 * Math.PI) % (2 * Math.PI);
    
    // Apply acceleration with variability - exact match to original
    let currentBaseAccelerationFactor = this.aiCar.baseAccelerationFactor;
    if (Math.random() < 0.2) {
      currentBaseAccelerationFactor = 0.05 + Math.random() * 0.04;
    }
    
    const accelerationMagnitudePerTargetFrame = this.aiCar.speed * currentBaseAccelerationFactor;
    const actualAcceleration = accelerationMagnitudePerTargetFrame * this.deltaTimeFactor;
    this.aiCar.dx += Math.cos(this.aiCar.angle) * actualAcceleration;
    this.aiCar.dy += Math.sin(this.aiCar.angle) * actualAcceleration;
    
    // Apply speed limit with variability - enhanced AI speed
    let aiSpeedVal = Math.sqrt(this.aiCar.dx ** 2 + this.aiCar.dy ** 2);
    let maxAiSpeed = this.aiCar.speed * (1.3 + Math.random() * 0.4);
    
    // Make AI faster when attacking or getting ball
    if (this.aiCar.state === "ATTACKING" || this.aiCar.state === "GETTING_BALL") {
      maxAiSpeed *= 1.2; // 20% faster when aggressive
    }
    
    if (aiSpeedVal > maxAiSpeed) {
      this.aiCar.dx = (this.aiCar.dx / aiSpeedVal) * maxAiSpeed;
      this.aiCar.dy = (this.aiCar.dy / aiSpeedVal) * maxAiSpeed;
    }
    
    // Apply friction
    this.aiCar.dx *= this.aiCar.frictionFactor;
    this.aiCar.dy *= this.aiCar.frictionFactor;
    
    // Update position
    this.aiCar.x += this.aiCar.dx * this.deltaTimeFactor;
    this.aiCar.y += this.aiCar.dy * this.deltaTimeFactor;
    
    // Keep AI car within field bounds
    const carHalfWidth = this.aiCar.width / 2;
    const carHalfHeight = this.aiCar.height / 2;
    
    if (this.aiCar.x - carHalfWidth < this.fieldRect.x) {
      this.aiCar.x = this.fieldRect.x + carHalfWidth;
      this.aiCar.dx = 0;
    }
    if (this.aiCar.x + carHalfWidth > this.fieldRect.x + this.fieldRect.width) {
      this.aiCar.x = this.fieldRect.x + this.fieldRect.width - carHalfWidth;
      this.aiCar.dx = 0;
    }
    if (this.aiCar.y - carHalfHeight < this.fieldRect.y) {
      this.aiCar.y = this.fieldRect.y + carHalfHeight;
      this.aiCar.dy = 0;
    }
    if (this.aiCar.y + carHalfHeight > this.fieldRect.y + this.fieldRect.height) {
      this.aiCar.y = this.fieldRect.y + this.fieldRect.height - carHalfHeight;
      this.aiCar.dy = 0;
    }
  }

  private updateBallPhysics() {
    if (!this.ball) return;
    
    // Apply friction to ball
    this.ball.dx *= 0.98;
    this.ball.dy *= 0.98;
    
    // Update ball position
    this.ball.x += this.ball.dx * this.deltaTimeFactor;
    this.ball.y += this.ball.dy * this.deltaTimeFactor;
    
    // Keep ball within field bounds with bounce
    if (this.ball.x - this.ball.radius < this.fieldRect.x) {
      this.ball.x = this.fieldRect.x + this.ball.radius;
      this.ball.dx = -this.ball.dx * 0.8;
    }
    if (this.ball.x + this.ball.radius > this.fieldRect.x + this.fieldRect.width) {
      this.ball.x = this.fieldRect.x + this.fieldRect.width - this.ball.radius;
      this.ball.dx = -this.ball.dx * 0.8;
    }
    if (this.ball.y - this.ball.radius < this.fieldRect.y) {
      this.ball.y = this.fieldRect.y + this.ball.radius;
      this.ball.dy = -this.ball.dy * 0.8;
    }
    if (this.ball.y + this.ball.radius > this.fieldRect.y + this.fieldRect.height) {
      this.ball.y = this.fieldRect.y + this.fieldRect.height - this.ball.radius;
      this.ball.dy = -this.ball.dy * 0.8;
    }
    
    // Check collision with cars
    this.checkCarBallCollisions();
  }

  private checkCarBallCollisions() {
    if (!this.ball || !this.playerCar || !this.aiCar) return;
    
    const allCars = [this.playerCar, this.aiCar];
    
    allCars.forEach((car) => {
      const distToCarSq = (this.ball.x - car.x) ** 2 + (this.ball.y - car.y) ** 2;
      const carInteractionRadiusSq = (car.height / 2 + this.ball.radius) ** 2;
      
      if (distToCarSq < carInteractionRadiusSq) {
        // Calculate collision normal
        let nX = this.ball.x - car.x;
        let nY = this.ball.y - car.y;
        const nMag = Math.sqrt(nX * nX + nY * nY);
        
        if (nMag < 0.001) {
          nX = Math.cos(car.angle);
          nY = Math.sin(car.angle);
        } else {
          nX /= nMag;
          nY /= nMag;
        }
        
        // Separate ball and car
        const currentDist = nMag;
        const requiredDist = car.height / 2 + this.ball.radius + 0.1;
        const overlapDist = requiredDist - currentDist;
        
        if (overlapDist > 0) {
          const totalMass = this.ball.mass + car.mass;
          const carMoveFraction = this.ball.mass / totalMass;
          const ballMoveFraction = car.mass / totalMass;
          
          car.x -= nX * overlapDist * carMoveFraction;
          car.y -= nY * overlapDist * carMoveFraction;
          this.ball.x += nX * overlapDist * ballMoveFraction;
          this.ball.y += nY * overlapDist * ballMoveFraction;
        }
        
        // Calculate relative velocity
        const relVelX = this.ball.dx - car.dx;
        const relVelY = this.ball.dy - car.dy;
        const restitution = 0.7;
        
        // Calculate impulse
        const impulse = 2 * (relVelX * nX + relVelY * nY) / (1 / this.ball.mass + 1 / car.mass);
        
        // Apply impulse
        this.ball.dx -= impulse * nX / this.ball.mass;
        this.ball.dy -= impulse * nY / this.ball.mass;
        car.dx += impulse * nX / car.mass;
        car.dy += impulse * nY / car.mass;
      }
    });
  }

  private updateControlsVisibility() {
    const showControls = this.gameState === "PLAYING" || this.gameState === "SUDDEN_DEATH" || this.gameState === "COUNTDOWN";
    
    const joystickContainer = document.getElementById('joystickContainer');
    const boostButton = document.getElementById('boostButton');
    
    if (joystickContainer) {
      joystickContainer.style.display = showControls ? "block" : "none";
    }
    
    if (boostButton) {
      boostButton.style.display = showControls ? "flex" : "none";
    }
  }

  public destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    // Remove event listeners
    this.canvas.removeEventListener('click', this.handleClick.bind(this));
    this.canvas.removeEventListener('mousedown', this.handleMouseDown.bind(this));
    this.canvas.removeEventListener('mouseup', this.handleMouseUp.bind(this));
    this.canvas.removeEventListener('mouseout', this.handleMouseOut.bind(this));
  }
}