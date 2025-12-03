import { useRef, useEffect, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Line } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, Camera, Repeat, Gauge, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import type { Technique } from '../backend';

interface Technique3DViewerProps {
  technique: Technique;
  autoPlay?: boolean;
}

interface AnimatedFigureProps {
  keyframes: Technique['motionDetails']['keyframes'];
  isPlaying: boolean;
  animationTime: number;
  cameraFollow: boolean;
  playbackSpeed: number;
}

// Check WebGL support with comprehensive error detection
function checkWebGLSupport(): { supported: boolean; error?: string } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
      return { supported: false, error: '您的浏览器不支持 WebGL' };
    }
    
    // Test if context is actually working
    if (!(gl instanceof WebGLRenderingContext) && !(gl instanceof WebGL2RenderingContext)) {
      return { supported: false, error: 'WebGL 上下文无效' };
    }
    
    // Clean up
    const loseContext = gl.getExtension('WEBGL_lose_context');
    if (loseContext) {
      loseContext.loseContext();
    }
    
    return { supported: true };
  } catch (e: any) {
    return { supported: false, error: `WebGL 初始化失败: ${e.message || '未知错误'}` };
  }
}

// Inverse kinematics helper for smoother joint motion
function applyInverseKinematics(
  position: THREE.Vector3,
  rotation: THREE.Euler,
  targetPosition: THREE.Vector3,
  targetRotation: THREE.Euler,
  smoothFactor: number
): { position: THREE.Vector3; rotation: THREE.Euler } {
  const newPosition = position.clone().lerp(targetPosition, smoothFactor);
  
  const currentQuat = new THREE.Quaternion().setFromEuler(rotation);
  const targetQuat = new THREE.Quaternion().setFromEuler(targetRotation);
  currentQuat.slerp(targetQuat, smoothFactor);
  
  const newRotation = new THREE.Euler().setFromQuaternion(currentQuat);
  
  return { position: newPosition, rotation: newRotation };
}

// Enhanced easing function for realistic motion timing
function getTimingEase(flow: string, t: number): number {
  switch (flow.toLowerCase()) {
    case 'explosive':
      return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
    case 'controlled':
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case 'static':
      return t * t * (3 - 2 * t);
    default:
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}

function AnimatedFigure({ keyframes, isPlaying, animationTime, cameraFollow, playbackSpeed }: AnimatedFigureProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  
  const prevPositionRef = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state, delta) => {
    if (!groupRef.current || keyframes.length === 0) return;

    const totalDuration = keyframes[keyframes.length - 1]?.time || 1;
    const normalizedTime = (animationTime % totalDuration) / totalDuration;
    
    let currentKeyframeIndex = 0;
    for (let i = 0; i < keyframes.length - 1; i++) {
      const nextTime = keyframes[i + 1].time / totalDuration;
      if (normalizedTime >= nextTime) {
        currentKeyframeIndex = i + 1;
      }
    }

    const currentKeyframe = keyframes[currentKeyframeIndex];
    const nextKeyframe = keyframes[(currentKeyframeIndex + 1) % keyframes.length];
    
    if (currentKeyframe && nextKeyframe) {
      const currentNormTime = currentKeyframe.time / totalDuration;
      const nextNormTime = nextKeyframe.time / totalDuration || 1;
      const segmentDuration = nextNormTime - currentNormTime || 1;
      const t = Math.max(0, Math.min(1, (normalizedTime - currentNormTime) / segmentDuration));

      const smoothT = getTimingEase('controlled', t);

      const targetPos = new THREE.Vector3(
        THREE.MathUtils.lerp(currentKeyframe.position.x, nextKeyframe.position.x, smoothT),
        THREE.MathUtils.lerp(currentKeyframe.position.y, nextKeyframe.position.y, smoothT),
        THREE.MathUtils.lerp(currentKeyframe.position.z, nextKeyframe.position.z, smoothT)
      );
      
      const velocity = targetPos.clone().sub(prevPositionRef.current);
      const balanceShift = velocity.multiplyScalar(0.05);
      targetPos.add(balanceShift);
      
      const ikResult = applyInverseKinematics(
        groupRef.current.position,
        groupRef.current.rotation,
        targetPos,
        new THREE.Euler(0, 0, 0),
        0.15 * playbackSpeed
      );
      
      groupRef.current.position.copy(ikResult.position);
      prevPositionRef.current.copy(targetPos);

      const currentQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(currentKeyframe.rotation.x, currentKeyframe.rotation.y, currentKeyframe.rotation.z)
      );
      const nextQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(nextKeyframe.rotation.x, nextKeyframe.rotation.y, nextKeyframe.rotation.z)
      );
      
      const targetQuat = new THREE.Quaternion().slerpQuaternions(currentQuat, nextQuat, smoothT);
      const currentGroupQuat = new THREE.Quaternion().setFromEuler(groupRef.current.rotation);
      
      currentGroupQuat.slerp(targetQuat, 0.15 * playbackSpeed);
      groupRef.current.rotation.setFromQuaternion(currentGroupQuat);

      if (leftArmRef.current) {
        const armRotation = Math.sin(animationTime * 2) * 0.3 + 0.2;
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, armRotation, 0.1);
      }
      
      if (rightArmRef.current) {
        const armRotation = Math.sin(animationTime * 2 + Math.PI) * 0.3 - 0.2;
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, armRotation, 0.1);
      }

      if (leftLegRef.current) {
        const legRotation = Math.sin(animationTime * 1.5) * 0.2;
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, legRotation, 0.1);
      }

      if (rightLegRef.current) {
        const legRotation = Math.sin(animationTime * 1.5 + Math.PI) * 0.2;
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, legRotation, 0.1);
      }

      if (cameraFollow && isPlaying) {
        const futurePos = targetPos.clone().add(velocity.multiplyScalar(2));
        
        const targetCameraPos = new THREE.Vector3(
          futurePos.x + 3,
          futurePos.y + 2.5,
          futurePos.z + 3
        );
        camera.position.lerp(targetCameraPos, 0.02 * playbackSpeed);
        
        const lookAtTarget = new THREE.Vector3(
          futurePos.x,
          futurePos.y + 0.4,
          futurePos.z
        );
        
        const direction = lookAtTarget.clone().sub(camera.position).normalize();
        const targetQuaternion = new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().lookAt(camera.position, lookAtTarget, new THREE.Vector3(0, 1, 0))
        );
        camera.quaternion.slerp(targetQuaternion, 0.03 * playbackSpeed);
      }
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.9, 0.25]} />
        <meshStandardMaterial color="#3b82f6" metalness={0.3} roughness={0.7} />
      </mesh>
      
      <mesh position={[0, 0.65, 0]} castShadow>
        <sphereGeometry args={[0.22, 20, 20]} />
        <meshStandardMaterial color="#60a5fa" metalness={0.2} roughness={0.8} />
      </mesh>
      
      <group ref={leftArmRef} position={[-0.35, 0.3, 0]}>
        <mesh rotation={[0, 0, 0.2]} castShadow>
          <boxGeometry args={[0.12, 0.65, 0.12]} />
          <meshStandardMaterial color="#2563eb" metalness={0.3} roughness={0.7} />
        </mesh>
      </group>
      
      <group ref={rightArmRef} position={[0.35, 0.3, 0]}>
        <mesh rotation={[0, 0, -0.2]} castShadow>
          <boxGeometry args={[0.12, 0.65, 0.12]} />
          <meshStandardMaterial color="#2563eb" metalness={0.3} roughness={0.7} />
        </mesh>
      </group>
      
      <group ref={leftLegRef} position={[-0.18, -0.75, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.75, 0.16]} />
          <meshStandardMaterial color="#1e40af" metalness={0.3} roughness={0.7} />
        </mesh>
      </group>
      
      <group ref={rightLegRef} position={[0.18, -0.75, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.75, 0.16]} />
          <meshStandardMaterial color="#1e40af" metalness={0.3} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

function PositionMarkers({ startPos, endPos }: { startPos: Technique['motionDetails']['startPosition3D'], endPos: Technique['motionDetails']['endPosition3D'] }) {
  const points = [
    new THREE.Vector3(startPos.x, startPos.y, startPos.z),
    new THREE.Vector3(endPos.x, endPos.y, endPos.z)
  ];

  return (
    <>
      <mesh position={[startPos.x, startPos.y, startPos.z]}>
        <sphereGeometry args={[0.12, 20, 20]} />
        <meshStandardMaterial color="#10b981" transparent opacity={0.7} emissive="#10b981" emissiveIntensity={0.3} />
      </mesh>
      
      <mesh position={[endPos.x, endPos.y, endPos.z]}>
        <sphereGeometry args={[0.12, 20, 20]} />
        <meshStandardMaterial color="#ef4444" transparent opacity={0.7} emissive="#ef4444" emissiveIntensity={0.3} />
      </mesh>
      
      <Line
        points={points}
        color="#94a3b8"
        lineWidth={2}
        dashed
        dashScale={2}
      />
    </>
  );
}

function Scene({ technique, isPlaying, animationTime, cameraFollow, playbackSpeed }: { technique: Technique; isPlaying: boolean; animationTime: number; cameraFollow: boolean; playbackSpeed: number }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[3, 2, 3]} />
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={1.5}
        maxDistance={12}
        enableDamping={true}
        dampingFactor={0.05}
      />
      
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow />
      <directionalLight position={[-5, 3, -5]} intensity={0.5} />
      <pointLight position={[0, 3, 0]} intensity={0.4} />
      <hemisphereLight args={['#87ceeb', '#654321', 0.3]} />
      
      <Grid 
        args={[12, 12]} 
        cellSize={0.5} 
        cellThickness={0.6}
        cellColor="#6b7280"
        sectionSize={1}
        sectionThickness={1.2}
        sectionColor="#374151"
        fadeDistance={18}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid={false}
      />
      
      <PositionMarkers 
        startPos={technique.motionDetails.startPosition3D}
        endPos={technique.motionDetails.endPosition3D}
      />
      
      {technique.motionDetails.keyframes.length > 0 && (
        <AnimatedFigure 
          keyframes={technique.motionDetails.keyframes}
          isPlaying={isPlaying}
          animationTime={animationTime}
          cameraFollow={cameraFollow}
          playbackSpeed={playbackSpeed}
        />
      )}
    </>
  );
}

export default function Technique3DViewer({ technique, autoPlay = false }: Technique3DViewerProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [animationTime, setAnimationTime] = useState(0);
  const [loop, setLoop] = useState(true);
  const [cameraFollow, setCameraFollow] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [canvasKey, setCanvasKey] = useState(0);
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const lastTimeRef = useRef<number>(Date.now());

  const totalDuration = technique.motionDetails.keyframes.length > 0
    ? technique.motionDetails.keyframes[technique.motionDetails.keyframes.length - 1].time
    : 1;

  // Check WebGL support on mount
  useEffect(() => {
    const webglCheck = checkWebGLSupport();
    setWebglSupported(webglCheck.supported);
    if (!webglCheck.supported) {
      setRenderError(webglCheck.error || 'WebGL 不可用');
      console.error('WebGL check failed:', webglCheck.error);
    } else {
      console.log('WebGL support confirmed');
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = Date.now();
      return;
    }

    let animationFrameId: number;
    
    const animate = () => {
      const now = Date.now();
      const delta = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      
      setAnimationTime((prev) => {
        const newTime = prev + (delta * playbackSpeed);
        if (newTime >= totalDuration) {
          if (loop) {
            return newTime % totalDuration;
          } else {
            setIsPlaying(false);
            return totalDuration;
          }
        }
        return newTime;
      });
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isPlaying, totalDuration, loop, playbackSpeed]);

  const handleReset = () => {
    setAnimationTime(0);
    setIsPlaying(false);
    lastTimeRef.current = Date.now();
  };

  const handleTogglePlay = () => {
    if (!isPlaying) {
      lastTimeRef.current = Date.now();
    }
    setIsPlaying(!isPlaying);
  };

  const handleRestartRenderer = useCallback(() => {
    console.log('Restarting renderer...');
    setRenderError(null);
    setCanvasKey(prev => prev + 1);
    setIsPlaying(false);
    setAnimationTime(0);
    
    // Re-check WebGL support
    const webglCheck = checkWebGLSupport();
    setWebglSupported(webglCheck.supported);
    if (!webglCheck.supported) {
      setRenderError(webglCheck.error || 'WebGL 不可用');
    }
  }, []);

  const handleCanvasCreated = useCallback(({ gl }: any) => {
    try {
      console.log('Canvas created, testing WebGL context...');
      const context = gl.getContext();
      if (!context) {
        throw new Error('无法获取 WebGL 上下文');
      }
      
      // Test basic rendering capability
      const testScene = new THREE.Scene();
      const testCamera = new THREE.PerspectiveCamera();
      gl.render(testScene, testCamera);
      
      console.log('WebGL context test successful');
    } catch (error: any) {
      console.error('WebGL context error:', error);
      setRenderError(error.message || 'WebGL 上下文创建失败');
    }
  }, []);

  const handleCanvasError = useCallback((error: any) => {
    console.error('Canvas error:', error);
    setRenderError('渲染器初始化失败');
  }, []);

  const hasAnimation = technique.motionDetails.keyframes.length > 0;

  const flowType = technique.motionDetails.flow.toLowerCase();
  const flowColors = {
    explosive: 'text-red-600 dark:text-red-400',
    controlled: 'text-blue-600 dark:text-blue-400',
    static: 'text-gray-600 dark:text-gray-400',
  };
  const flowColor = flowColors[flowType as keyof typeof flowColors] || 'text-gray-600 dark:text-gray-400';

  // Show error state if WebGL is not supported or rendering failed
  if (webglSupported === false || renderError) {
    return (
      <div className="space-y-4">
        <div className="relative w-full h-[450px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-lg overflow-hidden border-2 border-destructive/50 shadow-2xl">
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="text-center text-white p-6 bg-slate-900/90 rounded-lg border border-destructive/50 max-w-md space-y-4">
              <AlertTriangle className="h-12 w-12 text-destructive mx-auto animate-pulse" />
              <div>
                <p className="text-sm font-medium mb-2">3D 渲染不可用</p>
                <p className="text-xs text-slate-300 mb-4">
                  {renderError || 'WebGL 不可用'}
                </p>
              </div>
              <Button
                onClick={handleRestartRenderer}
                variant="outline"
                size="sm"
                className="gap-2 bg-slate-800 hover:bg-slate-700 border-slate-600"
              >
                <RefreshCw className="h-4 w-4" />
                重新启动渲染器
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading while checking WebGL support
  if (webglSupported === null) {
    return (
      <div className="space-y-4">
        <div className="relative w-full h-[450px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-lg overflow-hidden border-2 border-primary/20 shadow-2xl flex items-center justify-center">
          <div className="text-center text-white">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-sm">正在初始化 3D 渲染器...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative w-full h-[450px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-lg overflow-hidden border-2 border-primary/20 shadow-2xl">
        <Canvas 
          key={canvasKey}
          shadows 
          onCreated={handleCanvasCreated}
          gl={{
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance',
            failIfMajorPerformanceCaveat: false,
          }}
          onError={handleCanvasError}
        >
          <Scene 
            technique={technique} 
            isPlaying={isPlaying} 
            animationTime={animationTime} 
            cameraFollow={cameraFollow}
            playbackSpeed={playbackSpeed}
          />
        </Canvas>
        
        {!hasAnimation && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm pointer-events-none">
            <div className="text-center text-white p-6 bg-slate-900/80 rounded-lg border border-white/20">
              <p className="text-sm font-medium">无动画数据</p>
              <p className="text-xs text-slate-300 mt-1">仅显示位置标记</p>
            </div>
          </div>
        )}
      </div>

      {hasAnimation && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 justify-center flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTogglePlay}
              className="gap-2"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  暂停
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  播放
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              重置
            </Button>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
              <Repeat className="h-4 w-4 text-muted-foreground" />
              <Switch
                id="loop"
                checked={loop}
                onCheckedChange={setLoop}
              />
              <Label htmlFor="loop" className="text-xs cursor-pointer">循环</Label>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
              <Camera className="h-4 w-4 text-muted-foreground" />
              <Switch
                id="camera-follow"
                checked={cameraFollow}
                onCheckedChange={setCameraFollow}
              />
              <Label htmlFor="camera-follow" className="text-xs cursor-pointer">跟随</Label>
            </div>
          </div>

          <div className="space-y-2 px-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-muted-foreground" />
                <Label className="text-xs">播放速度</Label>
              </div>
              <span className="text-xs font-mono text-muted-foreground">
                {playbackSpeed.toFixed(1)}x
              </span>
            </div>
            <Slider
              value={[playbackSpeed]}
              onValueChange={(values) => setPlaybackSpeed(values[0])}
              min={0.1}
              max={2.0}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>慢动作 (0.1x)</span>
              <span>正常 (1.0x)</span>
              <span>快速 (2.0x)</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 p-2 bg-muted/50 rounded-md">
            <span className="text-xs text-muted-foreground">动作节奏:</span>
            <span className={`text-xs font-semibold capitalize ${flowColor}`}>
              {flowType === 'explosive' && '爆发式'}
              {flowType === 'controlled' && '控制式'}
              {flowType === 'static' && '静态'}
              {!['explosive', 'controlled', 'static'].includes(flowType) && flowType}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground font-mono min-w-[60px]">
              {animationTime.toFixed(1)}秒
            </span>
            <div className="flex-1">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-100"
                  style={{ width: `${(animationTime / totalDuration) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-xs text-muted-foreground font-mono min-w-[60px] text-right">
              {totalDuration.toFixed(1)}秒
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded border border-green-500/30">
          <div className="w-3 h-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50" />
          <span className="text-green-700 dark:text-green-300 font-medium">起始位置</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-red-500/10 rounded border border-red-500/30">
          <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50" />
          <span className="text-red-700 dark:text-red-300 font-medium">结束位置</span>
        </div>
      </div>
    </div>
  );
}
