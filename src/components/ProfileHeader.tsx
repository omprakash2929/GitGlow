import { motion } from 'framer-motion';
import { MapPin, Link as LinkIcon, Building2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export default function ProfileHeader({ profile, summary, orgs }: { profile: any, summary: string, orgs: any[] }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card text-card-foreground rounded-3xl p-6 sm:p-8 shadow-sm border border-border"
    >
      <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
        <Avatar className="w-32 h-32 border-4 border-primary/20">
          <AvatarImage src={profile.avatarUrl} alt={profile.login} />
          <AvatarFallback className="text-4xl bg-primary/10 text-primary">
            {profile.login.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                {profile.name || profile.login}
              </h1>
              <a 
                href={profile.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium text-lg"
              >
                @{profile.login}
              </a>
            </div>
          </div>
          
          <p className="text-foreground/80 text-lg mb-6 leading-relaxed max-w-3xl">
            {summary}
          </p>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {profile.location && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {profile.location}
              </div>
            )}
            {profile.bio && (
              <div className="flex items-center gap-1.5 max-w-sm truncate">
                <span className="truncate">{profile.bio}</span>
              </div>
            )}
          </div>
          
          {orgs && orgs.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-slate-500 flex items-center gap-1.5 mr-2">
                <Building2 className="w-4 h-4" /> Orgs
              </span>
              {orgs.map((org: any) => (
                <a 
                  key={org.login} 
                  href={`https://github.com/${org.login}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group relative"
                >
                  <img 
                    src={org.avatarUrl} 
                    alt={org.login} 
                    className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 hover:ring-2 ring-indigo-500 transition-all"
                    title={org.login}
                  />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
