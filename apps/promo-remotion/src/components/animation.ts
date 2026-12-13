import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../constants';

export const clamp = (value: number, min = 0, max = 1) => {
  return Math.min(max, Math.max(min, value));
};

export const fadeSlide = (frame: number, delay = 0, distance = 34) => {
  const start = delay;
  const end = delay + 18;
  const progress = interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic)
  });

  return {
    opacity: frame < start ? 0 : 0.18 + progress * 0.82,
    transform: `translateY(${(1 - progress) * distance}px)`
  };
};

export const pop = (frame: number, delay = 0) => {
  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps: FPS,
    config: {
      damping: 14,
      stiffness: 180,
      mass: 0.8
    }
  });

  return {
    opacity: clamp(progress),
    transform: `scale(${0.84 + clamp(progress) * 0.16})`
  };
};

export const phoneSlide = (frame: number, delay = 0) => {
  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps: FPS,
    config: {
      damping: 22,
      stiffness: 120,
      mass: 0.9
    }
  });

  return {
    opacity: clamp(progress),
    transform: `translateY(${(1 - clamp(progress)) * 180}px)`
  };
};

export const floatY = (frame: number, amount = 14, speed = 80) => {
  return Math.sin((frame / speed) * Math.PI * 2) * amount;
};

export const pulse = (frame: number, delay = 0) => {
  const local = Math.max(0, frame - delay);
  const wave = (Math.sin((local / 18) * Math.PI * 2) + 1) / 2;

  return {
    transform: `scale(${1 + wave * 0.08})`,
    boxShadow: `0 0 ${28 + wave * 34}px rgba(95, 163, 121, ${0.28 + wave * 0.22})`
  };
};
