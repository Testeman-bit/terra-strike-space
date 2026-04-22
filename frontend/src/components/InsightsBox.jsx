import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: 'easeOut',
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.35,
      ease: 'easeOut',
    },
  },
};

function InsightsBox({ insights }) {
  const LightbulbIcon = Icons.Lightbulb || Icons.HelpCircle;
  const TrendingUpIcon = Icons.TrendingUp || Icons.Activity;
  const AlertTriangleIcon = Icons.AlertTriangle || Icons.HelpCircle;
  const ThermometerIcon = Icons.Thermometer || Icons.Activity;
  const CheckCircleIcon = Icons.CheckCircle || Icons.Check;
  const ZapIcon = Icons.Zap || Icons.Activity;

  const iconMap = [
    ThermometerIcon,
    TrendingUpIcon,
    AlertTriangleIcon,
    CheckCircleIcon,
    ZapIcon,
    TrendingUpIcon,
  ];

  const displayInsights =
    Array.isArray(insights) && insights.length > 0
      ? insights
      : [
          'Temperatura subindo mais rápido que o normal',
          'Sensor S-04 registrou pico acima do limite',
          'Variação estável nas últimas 2 horas',
          'Média diária 1.3°C acima da semana anterior',
          'Nenhum alerta crítico nas últimas 6 horas',
        ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="bg-blue-50 rounded-2xl shadow-md p-6 mb-4 border border-blue-100 w-full"
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-100 shrink-0">
          <LightbulbIcon className="w-5 h-5 text-blue-600" strokeWidth={2} />
        </div>
        <h2 className="text-sm font-semibold tracking-wide text-blue-900 font-inter uppercase">
          Insights Inteligentes
        </h2>
      </div>

      <ul className="space-y-3">
        <AnimatePresence>
          {displayInsights.map((insight, index) => {
            const IconComponent = iconMap[index % iconMap.length];
            return (
              <motion.li
                key={index}
                variants={itemVariants}
                className="flex items-start gap-3 group"
              >
                <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-blue-100 shrink-0 mt-0.5 group-hover:bg-blue-200 transition-colors duration-200">
                  <IconComponent
                    className="w-3.5 h-3.5 text-blue-500"
                    strokeWidth={2.2}
                  />
                </div>
                <span className="text-sm font-medium text-blue-700 leading-snug font-inter">
                  {insight}
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {displayInsights.length === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-blue-400 font-inter text-center py-4"
        >
          Nenhum insight disponível no momento.
        </motion.p>
      )}
    </motion.div>
  );
}

export default InsightsBox;
