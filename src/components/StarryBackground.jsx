const STARS = [
  { top: '6%', left: '12%', size: 'w-1 h-1', delay: '0s' },
  { top: '11%', left: '42%', size: 'w-1.5 h-1.5', delay: '0.8s' },
  { top: '8%', left: '78%', size: 'w-1 h-1', delay: '1.5s' },
  { top: '18%', left: '24%', size: 'w-1 h-1', delay: '2.1s' },
  { top: '22%', left: '66%', size: 'w-1.5 h-1.5', delay: '0.4s' },
  { top: '15%', left: '90%', size: 'w-1 h-1', delay: '1.2s' },
  { top: '32%', left: '8%', size: 'w-1.5 h-1.5', delay: '1.9s' },
  { top: '38%', left: '84%', size: 'w-1 h-1', delay: '0.6s' },
  { top: '52%', left: '16%', size: 'w-1 h-1', delay: '2.5s' },
  { top: '64%', left: '92%', size: 'w-1.5 h-1.5', delay: '1.1s' },
  { top: '76%', left: '28%', size: 'w-1 h-1', delay: '0.3s' },
  { top: '85%', left: '72%', size: 'w-1 h-1', delay: '1.7s' },
];

export default function StarryBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {STARS.map((star, idx) => (
        <span
          key={idx}
          style={{ top: star.top, left: star.left, animationDelay: star.delay }}
          className={`absolute rounded-full ${
            idx % 2 === 0
              ? 'bg-amber shadow-star-amber'
              : 'bg-lavender shadow-star-lavender'
          } animate-twinkle motion-reduce:animate-none ${star.size}`}
        />
      ))}
    </div>
  );
}
