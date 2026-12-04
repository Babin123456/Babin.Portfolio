import React, { useEffect, useMemo, useRef, useState } from "react";

interface SkillSphereCloudProps {
  skills: string[];
  renderIcon: (skill: string) => React.ReactNode;
}

interface SpherePoint {
  skill: string;
  x: number;
  y: number;
  z: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function buildFibonacciSphere(skills: string[]): SpherePoint[] {
  const n = skills.length;
  if (n === 0) return [];
  if (n === 1) return [{ skill: skills[0], x: 0, y: 0, z: 1 }];

  return skills.map((skill, i) => {
    const y = 1 - (i / (n - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    return {
      skill,
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
    };
  });
}

const SkillSphereCloud: React.FC<SkillSphereCloudProps> = ({
  skills,
  renderIcon,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [radius, setRadius] = useState<number>(210);

  const rotRef = useRef({ x: 0.25, y: 0 });
  const velRef = useRef({ x: 0.0018, y: 0.0042 });
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const hoverRef = useRef(false);
  const cursorTiltRef = useRef({ x: 0, y: 0, inside: false });

  const points = useMemo(() => buildFibonacciSphere(skills), [skills]);

  // Responsive radius based on container width and number of skills
  useEffect(() => {
    const updateRadius = () => {
      const width = containerRef.current?.clientWidth ?? window.innerWidth;
      const base = width < 480 ? 125 : width < 768 ? 165 : 225;
      const countFactor =
        skills.length <= 4 ? 0.62 : skills.length <= 8 ? 0.78 : 1;
      setRadius(Math.round(base * countFactor));
    };

    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, [skills.length]);

  useEffect(() => {
    hoverRef.current = hoveredSkill !== null;
  }, [hoveredSkill]);

  // 3D rotation animation loop (delta-time normalized for 60/120/144Hz)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      if (!dragRef.current.active) {
        const idleSpeedY = hoverRef.current ? 0.0005 : 0.0032;
        const idleSpeedX = hoverRef.current ? 0.0002 : 0.001;

        const targetY = cursorTiltRef.current.inside
          ? idleSpeedY + cursorTiltRef.current.x * 0.0045
          : idleSpeedY;
        const targetX = cursorTiltRef.current.inside
          ? idleSpeedX + cursorTiltRef.current.y * 0.003
          : idleSpeedX;

        const ease = 1 - Math.exp(-0.06 * dt);
        velRef.current.x += (targetX - velRef.current.x) * ease;
        velRef.current.y += (targetY - velRef.current.y) * ease;

        rotRef.current.x += velRef.current.x * dt;
        rotRef.current.y += velRef.current.y * dt;
      }

      const sinX = Math.sin(rotRef.current.x);
      const cosX = Math.cos(rotRef.current.x);
      const sinY = Math.sin(rotRef.current.y);
      const cosY = Math.cos(rotRef.current.y);

      for (let i = 0; i < points.length; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const p = points[i];

        // Rotate around Y axis
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;

        // Rotate around X axis
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        // Depth from 0 (back) to 1 (front)
        const depth = (z2 + 1) / 2;
        const scale = 0.55 + depth * 0.5;
        const opacity = 0.25 + depth * 0.75;
        const zIndex = Math.round(depth * 100);

        const px = x1 * radius;
        const py = y2 * radius;

        el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [points, radius]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      cursorTiltRef.current.inside = true;
      cursorTiltRef.current.x =
        ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      cursorTiltRef.current.y =
        ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    if (!dragRef.current.active) return;

    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    const sensitivity = 0.0055;
    rotRef.current.y += dx * sensitivity;
    rotRef.current.x -= dy * sensitivity;

    velRef.current.y = dx * sensitivity * 0.6;
    velRef.current.x = -dy * sensitivity * 0.6;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handlePointerLeave = () => {
    dragRef.current.active = false;
    cursorTiltRef.current.inside = false;
    setHoveredSkill(null);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full max-w-3xl h-[360px] sm:h-[430px] md:h-[520px] flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing overflow-visible"
      aria-label="Interactive 3D Technical Skills Sphere"
    >
      {points.map((pt, index) => {
        const isHovered = hoveredSkill === pt.skill;
        return (
          <div
            key={pt.skill}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            onMouseEnter={() => setHoveredSkill(pt.skill)}
            onMouseLeave={() => setHoveredSkill(null)}
            className="absolute will-change-transform"
            style={{
              left: "50%",
              top: "50%",
              marginLeft: "-2.25rem",
              marginTop: "-2.25rem",
            }}
          >
            <div className="relative group">
              {isHovered && (
                <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-2.5 py-1 text-xs font-bold shadow-lg z-50">
                  {pt.skill}
                </div>
              )}
              <div
                className={`w-16 h-16 md:w-[4.5rem] md:h-[4.5rem] rounded-[16px] bg-[#F5EDE0]/85 dark:bg-white/5 backdrop-blur-md border flex items-center justify-center transition-all duration-200 overflow-hidden p-2 ${
                  isHovered
                    ? "border-blue-700/70 dark:border-[#89D3BD]/70 shadow-[0_10px_30px_rgba(29,78,216,0.28)] dark:shadow-[0_10px_30px_rgba(137,211,189,0.28)] scale-110"
                    : "border-[#E8DFC8] dark:border-white/10 shadow-sm"
                }`}
              >
                {renderIcon(pt.skill)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SkillSphereCloud;
