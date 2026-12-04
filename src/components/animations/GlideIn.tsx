import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

interface GlideInProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
  amount?: number;
}

export const GlideIn: React.FC<GlideInProps> = ({
  children,
  direction = 'up',
  distance = 55,
  delay = 0,
  duration = 0.85,
  className = "",
  once = true,
  amount = 0.08,
}) => {
  const getInitialPosition = () => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0, scale: 1 };
      case 'down':
        return { y: -distance, x: 0, scale: 1 };
      case 'left':
        return { x: distance, y: 0, scale: 1 }; // slides in from right to left
      case 'right':
        return { x: -distance, y: 0, scale: 1 }; // slides in from left to right
      case 'scale':
        return { x: 0, y: distance * 0.5, scale: 0.92 };
      case 'none':
      default:
        return { x: 0, y: 0, scale: 1 };
    }
  };

  const initial = {
    opacity: 0,
    filter: 'blur(5px)',
    ...getInitialPosition(),
  };

  const whileInView = {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
  };

  return (
    <motion.div
      initial={initial}
      whileInView={whileInView}
      viewport={{ once, amount, margin: "-20px" }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1], // Smooth editorial cubic-bezier glide curve
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface GlideStaggerProps {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
  once?: boolean;
}

export const GlideStagger: React.FC<GlideStaggerProps> = ({
  children,
  staggerDelay = 0.12,
  className = "",
  once = true,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.15, margin: "-30px" }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const GlideChild: React.FC<{
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
  distance?: number;
}> = ({
  children,
  className = "",
  direction = 'up',
  distance = 45,
}) => {
  const getInitial = () => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0, scale: 1 };
      case 'down':
        return { y: -distance, x: 0, scale: 1 };
      case 'left':
        return { x: distance, y: 0, scale: 1 };
      case 'right':
        return { x: -distance, y: 0, scale: 1 };
      case 'scale':
        return { x: 0, y: 20, scale: 0.92 };
      default:
        return { y: distance, x: 0, scale: 1 };
    }
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      filter: 'blur(4px)',
      ...getInitial(),
    },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
};

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3.5px] z-50 origin-left bg-gradient-to-r from-blush-400 via-marigold-400 to-blush-500 shadow-sm"
      style={{ scaleX }}
    />
  );
};
