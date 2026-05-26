import React from 'react';
import { Calendar, CheckCircle } from 'lucide-react';

export interface Campaign {
  _id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  goal: number;
  raised: number;
  walletAddress: string;
  creatorAddress: string;
  deadline: string;
  status: 'active' | 'completed' | 'expired';
  createdAt: string;
}

interface CampaignCardProps {
  campaign: Campaign;
  onClick: () => void;
}

const CampaignCard: React.FC<CampaignCardProps> = ({ campaign, onClick }) => {
  const { title, subtitle, image, goal, raised, deadline, status } = campaign;

  // Compute progress details
  const percentage = Math.min(Math.round((raised / goal) * 100), 100);
  
  // Compute time remaining
  const getDaysRemaining = () => {
    const diff = new Date(deadline).getTime() - new Date().getTime();
    if (diff <= 0) return 'Ended';
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days === 1 ? '1 Day Left' : `${days} Days Left`;
  };

  const isCompleted = status === 'completed' || raised >= goal;
  const isExpired = status === 'expired' && raised < goal;

  return (
    <div 
      onClick={onClick}
      className="glass-card overflow-hidden flex flex-col cursor-pointer border border-white/5 hover:border-[#00dbe7]/30 transition-all duration-300"
    >
      {/* Cover Image */}
      <div className="relative h-48 w-full overflow-hidden bg-surface-container">
        <img 
          src={image} 
          alt={title} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=600';
          }}
        />
        
        {/* Status Badges */}
        <div className="absolute top-3 right-3 flex gap-2">
          {isCompleted && (
            <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 backdrop-blur-md">
              <CheckCircle className="h-3.5 w-3.5" /> Successful
            </span>
          )}
          {isExpired && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400 backdrop-blur-md">
              Expired
            </span>
          )}
          {!isCompleted && !isExpired && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#00dbe7]/20 border border-[#00dbe7]/30 text-primary-fixed-dim backdrop-blur-md">
              Active
            </span>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-on-surface line-clamp-1 hover:text-primary-fixed-dim transition-colors font-display-lg">
          {title}
        </h3>
        <p className="text-on-surface-variant text-sm mt-1.5 line-clamp-2 min-h-[40px]">
          {subtitle}
        </p>

        {/* Progress System */}
        <div className="mt-6">
          <div className="flex justify-between text-xs font-semibold mb-2">
            <span className="text-on-surface-variant">Progress</span>
            <span className="text-primary-fixed-dim font-bold">{percentage}%</span>
          </div>
          
          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill progress-fill" 
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/5">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant/60 font-bold font-label-mono">Raised</span>
              <span className="text-sm font-bold text-[#00dbe7] font-mono">{raised.toFixed(3)} SOL</span>
            </div>
            <div className="text-right">
              <span className="block text-[10px] uppercase tracking-wider text-on-surface-variant/60 font-bold font-label-mono">Target</span>
              <span className="text-sm font-bold text-on-surface font-mono">{goal} SOL</span>
            </div>
          </div>
        </div>

        {/* Card Footer */}
        <div className="mt-auto pt-4 flex items-center justify-between text-xs text-on-surface-variant">
          <span className="flex items-center gap-1 font-medium font-label-mono">
            <Calendar className="h-3.5 w-3.5 text-on-surface-variant/60" />
            {getDaysRemaining()}
          </span>
          
          <span className="text-primary-fixed-dim font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
            Back Project →
          </span>
        </div>
      </div>
    </div>
  );
};

export default CampaignCard;
