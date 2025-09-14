'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { PrizeBin } from '@/types/game';

interface WinnerAnnouncementProps {
  prize: PrizeBin | null;
  show: boolean;
  onClose: () => void;
}

export function WinnerAnnouncement({ prize, show, onClose }: WinnerAnnouncementProps) {
  if (!prize || !show) return null;

  const isWin = prize.value > 0;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`bg-gradient-to-br ${
              isWin 
                ? 'from-yellow-400 via-orange-500 to-red-500' 
                : 'from-gray-600 via-gray-700 to-gray-800'
            } p-8 rounded-2xl shadow-2xl max-w-md w-full text-center border-4 border-white`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ 
              type: 'spring',
              stiffness: 200,
              damping: 20 
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {isWin ? (
              <>
                <motion.div
                  className="text-6xl mb-4"
                  animate={{ 
                    rotate: [0, -10, 10, -10, 10, 0],
                    scale: [1, 1.2, 1, 1.2, 1]
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    repeatDelay: 2
                  }}
                >
                  🎉
                </motion.div>
                
                <h2 className="text-4xl font-bold text-white mb-2">
                  WINNER!
                </h2>
                
                <div className="bg-white/20 rounded-lg p-4 mb-4">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {prize.name}
                  </h3>
                  <p className="text-white/90 text-lg">
                    {prize.description}
                  </p>
                </div>
                
                <motion.div
                  className="text-3xl font-bold text-white mb-4"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ 
                    duration: 0.5,
                    repeat: Infinity,
                    repeatDelay: 1
                  }}
                >
                  ${prize.value}
                </motion.div>
              </>
            ) : (
              <>
                <div className="text-6xl mb-4">😔</div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  Better Luck Next Time!
                </h2>
                <p className="text-white/90 text-lg mb-4">
                  {prize.description}
                </p>
              </>
            )}
            
            <motion.button
              className="bg-white text-gray-800 font-bold py-3 px-8 rounded-full hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
            >
              {isWin ? '🎊 Awesome!' : '🍀 Try Again'}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
