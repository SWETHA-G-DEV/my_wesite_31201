import { useEffect, useRef } from "react";

interface StarfieldCanvasProps {
  celebrationBurst: number;
  ambientBoost?: boolean;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  hue: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

interface FloatingHeart {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftX: number;
  phase: number;
  alpha: number;
  color: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
  color: string;
  shape: "rect" | "star" | "heart";
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(x, y + topCurveHeight);
  ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
  ctx.bezierCurveTo(
    x - size / 2,
    y + (size + topCurveHeight) / 2,
    x,
    y + (size + topCurveHeight) / 1.45,
    x,
    y + size
  );
  ctx.bezierCurveTo(
    x,
    y + (size + topCurveHeight) / 1.45,
    x + size / 2,
    y + (size + topCurveHeight) / 2,
    x + size / 2,
    y + topCurveHeight
  );
  ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
  ctx.closePath();
  ctx.fill();
}

function drawSparkleStar(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    const innerAngle = angle + Math.PI / 4;
    ctx.lineTo(x + Math.cos(innerAngle) * (radius * 0.32), y + Math.sin(innerAngle) * (radius * 0.32));
  }
  ctx.closePath();
  ctx.fill();
}

export function StarfieldCanvas({ celebrationBurst, ambientBoost = false }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const ambientBoostRef = useRef(ambientBoost);

  useEffect(() => {
    ambientBoostRef.current = ambientBoost;
  }, [ambientBoost]);

  // Spawn celebratory burst whenever counter increments
  useEffect(() => {
    if (celebrationBurst === 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const palette = ["#F4A9C7", "#C4B5FD", "#F7E7B4", "#FDE2E9", "#A78BFA", "#FFFFFF"];
    const shapes: ConfettiPiece["shape"][] = ["rect", "star", "heart"];

    const spawned: ConfettiPiece[] = [];
    for (let i = 0; i < 110; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * (0.18 + Math.random() * 0.2) : width * (0.62 + Math.random() * 0.2);
      const originY = height * (0.18 + Math.random() * 0.28);
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const speed = 2.6 + Math.random() * 5.2;

      spawned.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: 6 + Math.random() * 9,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        alpha: 1,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }

    confettiRef.current = [...confettiRef.current.slice(-140), ...spawned];
  }, [celebrationBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const starColors = ["#FFFFFF", "#F7F3E9", "#E9D5FF", "#FCE7F3"];
    const starCount = Math.min(180, Math.floor((width * height) / 8500));
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.9,
      baseAlpha: 0.25 + Math.random() * 0.7,
      twinkleSpeed: 0.4 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      hue: starColors[Math.floor(Math.random() * starColors.length)],
    }));

    const heartColors = ["rgba(244, 169, 199, 0.5)", "rgba(196, 181, 253, 0.42)", "rgba(253, 226, 233, 0.48)"];
    const hearts: FloatingHeart[] = Array.from({ length: 16 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 9 + Math.random() * 11,
      speedY: 0.24 + Math.random() * 0.42,
      driftX: 0.25 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.32,
      color: heartColors[Math.floor(Math.random() * heartColors.length)],
    }));

    const shootingStars: ShootingStar[] = [];
    let nextShootTime = performance.now() + 2600;
    let rafId = 0;

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Stars
      for (const s of stars) {
        const twinkle = prefersReducedMotion
          ? 1
          : 0.55 + 0.45 * Math.sin(time * 0.0012 * s.twinkleSpeed + s.phase);
        const boost = ambientBoostRef.current ? 1.25 : 1;
        ctx.globalAlpha = Math.min(1, s.baseAlpha * twinkle * boost);
        ctx.fillStyle = s.hue;
        if (s.radius > 1.9) {
          drawSparkleStar(ctx, s.x, s.y, s.radius * 1.9);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Shooting stars
      if (!prefersReducedMotion && time > nextShootTime) {
        shootingStars.push({
          x: width * (0.15 + Math.random() * 0.7),
          y: height * (0.04 + Math.random() * 0.28),
          vx: -5.5 - Math.random() * 3.5,
          vy: 2.2 + Math.random() * 1.6,
          life: 0,
          maxLife: 48 + Math.random() * 24,
          length: 80 + Math.random() * 65,
        });
        nextShootTime = time + 4200 + Math.random() * 4800;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += ss.vx;
        ss.y += ss.vy;
        ss.life += 1;
        const progress = ss.life / ss.maxLife;
        const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;

        const norm = Math.hypot(ss.vx, ss.vy) || 1;
        const tailX = ss.x - (ss.vx / norm) * ss.length;
        const tailY = ss.y - (ss.vy / norm) * ss.length;
        const grad = ctx.createLinearGradient(ss.x, ss.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 248, 240, ${alpha * 0.9})`);
        grad.addColorStop(0.5, `rgba(216, 180, 254, ${alpha * 0.4})`);
        grad.addColorStop(1, "rgba(216, 180, 254, 0)");

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        if (ss.life >= ss.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      // Gently rising ambient hearts
      for (const h of hearts) {
        if (!prefersReducedMotion) {
          h.y -= h.speedY * (ambientBoostRef.current ? 1.85 : 1);
          h.x += Math.sin(time * 0.0008 + h.phase) * h.driftX;
          if (h.y < -30) {
            h.y = height + 24;
            h.x = Math.random() * width;
          }
        }
        ctx.globalAlpha = Math.min(0.82, h.alpha * (ambientBoostRef.current ? 1.4 : 1));
        ctx.fillStyle = h.color;
        drawHeart(ctx, h.x, h.y, h.size);
      }

      // Confetti & celebration sparkles
      for (let i = confettiRef.current.length - 1; i >= 0; i--) {
        const p = confettiRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.068; // gentle gravity
        p.vx *= 0.99;
        p.rotation += p.rotationSpeed;
        p.alpha -= 0.0052;

        if (p.alpha <= 0.02 || p.y > height + 40) {
          confettiRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "heart") {
          drawHeart(ctx, 0, -p.size / 2, p.size * 1.15);
        } else if (p.shape === "star") {
          drawSparkleStar(ctx, 0, 0, p.size * 0.72);
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.28, p.size, p.size * 0.56);
        }
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
