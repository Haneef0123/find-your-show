import React from "react";
import { motion } from "framer-motion";

interface InfoCardProps {
  title: string;
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const InfoCard = React.memo<InfoCardProps>(
  ({ title, children, delay = 0, className = "" }) => {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className={`bg-white rounded-xl p-8 shadow-sm border border-gray-100 ${className}`}
      >
        <h2 className="text-2xl font-bold text-dark mb-4">{title}</h2>
        {children}
      </motion.section>
    );
  }
);

InfoCard.displayName = "InfoCard";
