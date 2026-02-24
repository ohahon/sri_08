/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars, PerspectiveCamera, Center } from '@react-three/drei';
import * as THREE from 'three';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate } from 'motion/react';
import { Heart as HeartIcon, Sparkles, Moon, Star, Compass, Infinity as InfinityIcon } from 'lucide-react';

// --- 3D Components ---

function HeartModel({ scrollProgress }: { scrollProgress: any }) {
  const heartRef = useRef<THREE.Group>(null);

  const heartShape = useMemo(() => {
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x + 5, y + 5);
    shape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
    shape.bezierCurveTo(x - 6, y, x - 6, y + 7, x - 6, y + 7);
    shape.bezierCurveTo(x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19);
    shape.bezierCurveTo(x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7);
    shape.bezierCurveTo(x + 16, y + 7, x + 16, y, x + 10, y);
    shape.bezierCurveTo(x + 7, y, x + 5, y + 5, x + 5, y + 5);
    return shape;
  }, []);

  const extrudeSettings = {
    depth: 2,
    bevelEnabled: true,
    bevelSegments: 20,
    steps: 2,
    bevelSize: 1,
    bevelThickness: 1,
  };

  useFrame((state) => {
    if (heartRef.current) {
      // Base rotation
      heartRef.current.rotation.y = scrollProgress.get() * Math.PI * 4;
      heartRef.current.rotation.z = Math.sin(state.clock.getElapsedTime()) * 0.1;
      heartRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.5;
    }
  });

  return (
    <group ref={heartRef} rotation={[Math.PI, 0, 0]} scale={0.25}>
      <Center>
        <mesh>
          <extrudeGeometry args={[heartShape, extrudeSettings]} />
          <meshStandardMaterial
            color="#ff2d55"
            emissive="#ff2d55"
            emissiveIntensity={0.5}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
      </Center>
      {/* Glow effect */}
      <pointLight color="#ff2d55" intensity={2} distance={20} />
    </group>
  );
}

function HeartParticles({ count = 100 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const scrollOffset = useRef(0);

  // Create base heart shape geometry
  const heartShape = useMemo(() => {
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x + 5, y + 5);
    shape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
    shape.bezierCurveTo(x - 6, y, x - 6, y + 7, x - 6, y + 7);
    shape.bezierCurveTo(x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19);
    shape.bezierCurveTo(x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7);
    shape.bezierCurveTo(x + 16, y + 7, x + 16, y, x + 10, y);
    shape.bezierCurveTo(x + 7, y, x + 5, y + 5, x + 5, y + 5);
    return shape;
  }, []);

  const extrudeSettings = { depth: 1, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.5, bevelThickness: 0.5 };

  // Setup initial particle data
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 40;
      const y = (Math.random() - 0.5) * 40;
      const z = (Math.random() - 0.5) * 20 - 10;
      const scale = Math.random() * 0.03 + 0.01;
      const rotationY = Math.random() * Math.PI * 2;
      const rotationZ = (Math.random() - 0.5) * Math.PI;
      const speed = Math.random() * 0.2 + 0.1;
      const wobbleSpeed = Math.random() * 2 + 1;
      temp.push({ x, y, z, scale, rotationY, rotationZ, speed, wobbleSpeed, initialY: y });
    }
    return temp;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (meshRef.current) {
      particles.forEach((particle, i) => {
        // Simple linear falling effect that loops cleanly
        let currentY = particle.initialY - (time * particle.speed);
        // Loop back to top (40 units high)
        while (currentY < -20) {
          currentY += 40;
        }

        dummy.position.set(
          particle.x + Math.sin(time * particle.wobbleSpeed) * 0.5,
          currentY,
          particle.z
        );

        dummy.rotation.set(
          Math.PI, // upside down fix for heart shape
          particle.rotationY + time * 0.5,
          particle.rotationZ + Math.sin(time) * 0.2
        );

        dummy.scale.set(particle.scale, particle.scale, particle.scale);
        dummy.updateMatrix();
        meshRef.current?.setMatrixAt(i, dummy.matrix);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <extrudeGeometry args={[heartShape, extrudeSettings]} />
      <meshStandardMaterial
        color="#ff6b81"
        emissive="#ff2d55"
        emissiveIntensity={0.8}
        roughness={0.1}
        metalness={0.3}
        transparent
        opacity={0.6}
      />
    </instancedMesh>
  );
}

function Scene({ scrollProgress }: { scrollProgress: any }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 10]} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />

      <HeartParticles count={150} />

      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <HeartModel scrollProgress={scrollProgress} />
      </Float>
    </>
  );
}

// --- UI Components ---

const Section = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <section className={`min-h-screen flex flex-col items-center justify-center px-6 relative z-10 ${className}`}>
    {children}
  </section>
);

// Interactive Card Stack Component
function InteractiveCardStack() {
  const [cards, setCards] = React.useState([1, 2, 3, 4]);

  const handleDragEnd = (_event: any, info: any) => {
    // If dragged far enough to the left or right, move the top card to the back
    if (Math.abs(info.offset.x) > 100) {
      setCards((prev) => {
        const newCards = [...prev];
        const topCard = newCards.shift();
        if (topCard) newCards.push(topCard);
        return newCards;
      });
    }
  };

  return (
    <>
      {cards.map((cardNumber, i) => {
        const isTop = i === 0;

        // Match the styling from the reference where cards fan out to the left and down
        const rotation = i * -8;
        const yOffset = i * 15;
        const scale = 1 - i * 0.05;
        const brightness = 1 - i * 0.15;

        return (
          <motion.div
            key={cardNumber}
            drag={isTop ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={isTop ? handleDragEnd : undefined}
            layout // smoothly transition when the array order changes
            initial={false}
            animate={{
              x: 0,
              rotate: rotation,
              y: yOffset,
              scale: scale,
              filter: `brightness(${brightness})`,
              zIndex: cards.length - i,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={`absolute w-full h-full rounded-2xl overflow-hidden shadow-2xl glass-panel border border-white/20 ${isTop ? "cursor-grab active:cursor-grabbing hover:scale-105" : ""
              }`}
          >
            <img
              src={cardNumber === 1 ? `/ca${cardNumber}.jpg` : `/ca${cardNumber}.png`}
              className="w-full h-full object-cover pointer-events-none"
              alt={`Photo Card ${cardNumber}`}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </motion.div>
        );
      })}
    </>
  );
}

// Glowing Banner Component
function GlowingBanner() {
  return (
    <motion.div
      className="relative w-80 md:w-[32rem] lg:w-[40rem] aspect-[16/9] rounded-3xl overflow-hidden glass-panel border border-cyan-400/30 cursor-pointer"
      initial={{ boxShadow: "0px 0px 30px rgba(34, 211, 238, 0.2)" }}
      whileHover={{
        boxShadow: "0px 0px 60px rgba(34, 211, 238, 0.8)",
        scale: 1.02
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <img
        src="/banner.jpg"
        className="w-full h-full object-cover"
        alt="Banner Top Layer"
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
    </motion.div>
  );
}

// Interactive Proposal Component
function InteractiveProposal({ opacity, accepted, setAccepted }: { opacity: any, accepted: boolean, setAccepted: (val: boolean) => void }) {
  const [noButtonPosition, setNoButtonPosition] = React.useState({ x: 0, y: 0 });

  const moveNoButton = () => {
    if (accepted) return;
    const newX = (Math.random() - 0.5) * 300; // Move randomly within 300px horizontal
    const newY = (Math.random() - 0.5) * 300; // Move randomly within 300px vertical
    setNoButtonPosition({ x: newX, y: newY });
  };

  return (
    <motion.div
      style={{ opacity }}
      className="text-center relative z-20 flex flex-col items-center pointer-events-auto w-full max-w-2xl px-6"
    >
      <h2 className="font-serif text-5xl md:text-7xl mb-8 italic">
        {accepted ? "Happy Valentine's Day" : "Will you marry me?"}
      </h2>

      {!accepted ? (
        <div className="flex items-center justify-center gap-8 mb-12 h-20 relative w-full max-w-sm mx-auto">
          <button
            onClick={() => setAccepted(true)}
            className="px-8 py-3 rounded-full bg-pink-500 hover:bg-pink-400 text-white transition-all duration-300 uppercase text-sm tracking-widest font-bold z-20 shadow-[0_0_20px_rgba(236,72,153,0.5)] cursor-pointer"
          >
            Yes
          </button>

          {/* Using a wrapper relative to the container center to prevent collapse/clipping */}
          <div className="absolute left-[65%] top-1/2 -translate-y-1/2">
            <motion.button
              animate={{ x: noButtonPosition.x, y: noButtonPosition.y }}
              onHoverStart={moveNoButton}
              onClick={moveNoButton} // Just in case they manage to click it on touch devices
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="px-8 py-3 rounded-full border border-white/20 hover:bg-white/10 text-white transition-colors duration-300 uppercase text-sm tracking-widest font-bold z-20"
            >
              No
            </motion.button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="flex flex-col items-center mb-12"
        >
          <div className="flex items-center justify-center gap-4 mb-8">
            <Star className="w-4 h-4 text-yellow-500" />
            <div className="h-px w-24 bg-white/20" />
            <span className="text-sm uppercase tracking-widest font-semibold">Forever & Always</span>
            <div className="h-px w-24 bg-white/20" />
            <Star className="w-4 h-4 text-yellow-500" />
          </div>
        </motion.div>
      )}

      {accepted && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="px-8 py-3 mt-8 rounded-full border border-white/20 hover:bg-white hover:text-black transition-all duration-500 uppercase text-xs tracking-widest font-bold z-20 relative cursor-pointer"
        >
          Back to Start
        </button>
      )}
    </motion.div>
  );
}

export default function App() {
  const [proposalAccepted, setProposalAccepted] = React.useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 40,
    damping: 20,
    restDelta: 0.001
  });

  const opacity1 = useTransform(smoothProgress, [0, 0.15], [1, 0]);
  const opacity2 = useTransform(smoothProgress, [0.1, 0.15, 0.25, 0.3], [0, 1, 1, 0]);
  const opacity3 = useTransform(smoothProgress, [0.25, 0.3, 0.45, 0.5], [0, 1, 1, 0]);
  const stickerScale3 = useTransform(smoothProgress, [0.26, 0.29, 0.32, 0.45, 0.5], [0, 1.2, 1, 1, 0]);
  const stickerOpacity3 = useTransform(smoothProgress, [0.26, 0.29, 0.45, 0.5], [0, 1, 1, 0]);
  const opacity4 = useTransform(smoothProgress, [0.45, 0.5, 0.65, 0.7], [0, 1, 1, 0]);
  const opacity5 = useTransform(smoothProgress, [0.65, 0.7, 0.8, 0.85], [0, 1, 1, 0]);
  const opacity6 = useTransform(smoothProgress, [0.8, 0.85], [0, 1]);

  const scale1 = useTransform(smoothProgress, [0, 0.15], [1, 0.8]);
  const y1 = useTransform(smoothProgress, [0, 0.15], [0, -50]);

  // Image animations for Sections 2 to 6
  const boyX2 = useTransform(smoothProgress, [0.1, 0.15], ["-100vw", "0vw"]);
  const girlX2 = useTransform(smoothProgress, [0.1, 0.15], ["100vw", "0vw"]);

  const boyX3 = useTransform(smoothProgress, [0.25, 0.3], ["-100vw", "0vw"]);
  const girlX3 = useTransform(smoothProgress, [0.25, 0.3], ["100vw", "0vw"]);

  const boyX4 = useTransform(smoothProgress, [0.45, 0.5], ["-100vw", "0vw"]);
  const girlX4 = useTransform(smoothProgress, [0.45, 0.5], ["100vw", "0vw"]);

  const boyX5 = useTransform(smoothProgress, [0.65, 0.7], ["-100vw", "0vw"]);
  const girlX5 = useTransform(smoothProgress, [0.65, 0.7], ["100vw", "0vw"]);

  const boyX6 = useTransform(smoothProgress, [0.8, 0.85], ["-100vw", "0vw"]);
  const girlX6 = useTransform(smoothProgress, [0.8, 0.85], ["100vw", "0vw"]);

  return (
    <div ref={containerRef} className="relative bg-black text-white font-sans overflow-x-hidden">
      {/* 3D Background Layer */}
      <div className="fixed inset-0 z-0 flex items-center justify-center">
        <Canvas>
          <Scene scrollProgress={smoothProgress} />
        </Canvas>
      </div>

      {/* Scrollytelling Content */}
      <div className="relative z-10 w-full">
        <Section>
          <motion.div
            style={{ opacity: opacity1, scale: scale1, y: y1 }}
            className="text-center"
          >
            <h1 className="font-serif text-6xl md:text-8xl mb-4 tracking-tighter italic">
              To My Universe
            </h1>
            <p className="text-white/60 text-sm uppercase tracking-[0.3em] font-medium">
              Scroll to explore our galaxy
            </p>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="mt-12 flex justify-center"
            >
              <div className="w-px h-12 bg-gradient-to-b from-white to-transparent" />
            </motion.div>
          </motion.div>
        </Section>

        <Section>
          <motion.img
            whileHover={{ scale: 1.15, rotate: -3 }}
            src="/boy1.png"
            style={{ x: boyX2, opacity: opacity2 }}
            className="absolute left-4 md:left-12 lg:left-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Boy 1"
          />
          <motion.img
            whileHover={{ scale: 1.15, rotate: 3 }}
            src="/girl1.png"
            style={{ x: girlX2, opacity: opacity2 }}
            className="absolute right-4 md:right-12 lg:right-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Girl 1"
          />
          <motion.div
            style={{ opacity: opacity2 }}
            className="max-w-xl text-center glass-panel p-12 rounded-3xl relative z-20"
          >
            {/* Floating Emojis */}
            <motion.span
              animate={{ y: [0, -10, 0], rotate: [-10, 10, -10] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-8 -left-8 text-4xl"
            >😇</motion.span>
            <motion.span
              animate={{ y: [0, 15, 0], rotate: [10, -10, 10] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut", delay: 0.5 }}
              className="absolute -top-12 -right-8 text-5xl"
            >😂</motion.span>
            <motion.span
              animate={{ y: [0, -15, 0], rotate: [-5, 15, -5] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-10 -left-6 text-5xl"
            >😁</motion.span>
            <motion.span
              animate={{ y: [0, 10, 0], rotate: [5, -5, 5] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut", delay: 1.5 }}
              className="absolute -bottom-8 -right-10 text-4xl"
            >😅</motion.span>

            <Sparkles className="w-8 h-8 text-pink-500 mx-auto mb-6 relative z-10" />
            <h2 className="font-serif text-4xl mb-6 italic relative z-10">From Best Friends to Forever...</h2>
            <p className="text-lg leading-relaxed text-white/80 relative z-10">
              Who would have thought that my favorite person to laugh with would become the one my heart beats for? Every memory we built as friends was simply preparing us for the beautiful love story we now share.
            </p>
          </motion.div>
        </Section>

        <Section>
          <motion.img
            whileHover={{ scale: 1.15, rotate: -3 }}
            src="/boy2.png"
            style={{ x: boyX3, opacity: opacity3 }}
            className="absolute left-4 md:left-12 lg:left-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Boy 2"
          />
          <motion.img
            whileHover={{ scale: 1.15, rotate: 3 }}
            src="/girl2.png"
            style={{ x: girlX3, opacity: opacity3 }}
            className="absolute right-4 md:right-12 lg:right-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Girl 2"
          />

          <motion.div
            style={{ opacity: opacity3 }}
            className="max-w-xl text-center glass-panel p-12 rounded-3xl relative z-20"
          >
            {/* Stickers arranged on the borders of the card */}
            <motion.img src="/stick1.png" style={{ scale: stickerScale3 }} className="absolute -top-12 -left-12 w-20 md:w-28 h-auto -rotate-12 z-30" alt="Sticker 1" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <motion.img src="/stick2.png" style={{ scale: stickerScale3 }} className="absolute -top-12 -right-12 w-20 md:w-28 h-auto rotate-12 z-30" alt="Sticker 2" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <motion.img src="/stick3.png" style={{ scale: stickerScale3 }} className="absolute -bottom-12 -left-12 w-20 md:w-28 h-auto rotate-6 z-30" alt="Sticker 3" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <motion.img src="/stick4.png" style={{ scale: stickerScale3 }} className="absolute -bottom-12 -right-12 w-20 md:w-28 h-auto -rotate-12 z-30" alt="Sticker 4" onError={(e) => { e.currentTarget.style.display = 'none'; }} />

            <Compass className="w-8 h-8 text-blue-400 mx-auto mb-6" />
            <h2 className="font-serif text-4xl mb-6 italic">My Greatest Motivation...</h2>
            <p className="text-lg leading-relaxed text-white/80">
              Your belief in me pushes me to reach for the stars. You are not just my love, but the force that drives me to be my absolute best every single day.
            </p>
          </motion.div>
        </Section>

        <Section>
          <motion.img
            whileHover={{ scale: 1.15, rotate: -3 }}
            src="/boy3.png"
            style={{ x: boyX4, opacity: opacity4 }}
            className="absolute left-4 md:left-12 lg:left-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Boy 3"
          />
          <motion.img
            whileHover={{ scale: 1.15, rotate: 3 }}
            src="/girl3.png"
            style={{ x: girlX4, opacity: opacity4 }}
            className="absolute right-4 md:right-12 lg:right-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Girl 3"
          />
          <motion.div
            style={{ opacity: opacity4 }}
            className="relative w-72 h-96 mx-auto z-20 flex items-center justify-center cursor-pointer pointer-events-auto"
          >
            <InteractiveCardStack />
          </motion.div>
        </Section>

        <Section>
          <motion.img
            whileHover={{ scale: 1.15, rotate: -3 }}
            src="/boy4.png"
            style={{ x: boyX5, opacity: opacity5 }}
            className="absolute left-4 md:left-12 lg:left-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Boy 4"
          />
          <motion.img
            whileHover={{ scale: 1.15, rotate: 3 }}
            src="/girl4.png"
            style={{ x: girlX5, opacity: opacity5 }}
            className="absolute right-4 md:right-12 lg:right-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Girl 4"
          />
          <motion.div
            style={{ opacity: opacity5 }}
            className="relative z-20 flex flex-col items-center justify-center pointer-events-auto"
          >
            <h2 className="font-serif text-3xl md:text-5xl mb-8 italic text-center flex items-center justify-center gap-4">
              I will fall for it
              <motion.div
                animate={{
                  textShadow: [
                    "0 0 10px #22d3ee",
                    "0 0 20px #22d3ee",
                    "0 0 10px #22d3ee"
                  ],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <InfinityIcon className="w-10 h-10 md:w-16 md:h-16 text-cyan-400" />
              </motion.div>
              times
            </h2>

            <GlowingBanner />
          </motion.div>
        </Section>

        <Section>
          <motion.img
            whileHover={{ scale: 1.15, rotate: -3 }}
            src="/boy5.png"
            style={{ x: boyX6, opacity: opacity6 }}
            className="absolute left-4 md:left-12 lg:left-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Boy 5"
          />
          <motion.img
            whileHover={{ scale: 1.15, rotate: 3 }}
            src="/girl5.png"
            style={{ x: girlX6, opacity: opacity6 }}
            className="absolute right-4 md:right-12 lg:right-24 top-1/2 -translate-y-1/2 h-48 md:h-64 lg:h-80 w-auto object-contain z-30 cursor-pointer pointer-events-auto"
            alt="Girl 5"
          />
          <InteractiveProposal opacity={opacity6} accepted={proposalAccepted} setAccepted={setProposalAccepted} />
        </Section>
      </div>

      {/* Decorative Elements */}
      <div className="fixed bottom-8 left-8 z-20 pointer-events-none">
        <div className="flex items-center gap-3 opacity-30">
          <Moon className="w-4 h-4" />
          <span className="text-[10px] uppercase tracking-widest">Celestial Connection v1.0</span>
        </div>
      </div>

      {/* Persistent Dynamic Footer */}
      <div className="fixed bottom-8 right-8 z-30 pointer-events-none">
        <div className="text-right text-lg md:text-xl font-serif italic text-pink-300 flex items-center gap-2">
          <span>by your</span>
          <div className="relative inline-flex flex-col items-center justify-center h-8">
            <span
              className={`transition-all duration-1000 ${proposalAccepted ? 'line-through text-white/40' : 'text-pink-300'}`}
            >
              lover
            </span>
            {proposalAccepted && (
              <motion.span
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: -25, opacity: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                className="absolute font-bold tracking-widest uppercase text-lg text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] whitespace-nowrap"
              >
                Husband
              </motion.span>
            )}
          </div>
          <span>Surya</span>
        </div>
      </div>

      {/* Removed Global Floating Background Stickers as they are now static in section 3 */}
    </div>
  );
}
