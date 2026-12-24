'use client';

import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';

type AnimatedButtonProps = HTMLMotionProps<'button'>;

export function AnimatedButton({ disabled, ...props }: AnimatedButtonProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      {...props}
      disabled={disabled}
      whileHover={!reduceMotion && !disabled ? { y: -1, scale: 1.015 } : undefined}
      whileTap={!reduceMotion && !disabled ? { y: 0, scale: 0.975 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
    />
  );
}
