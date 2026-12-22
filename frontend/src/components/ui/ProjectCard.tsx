import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';
import { buttonClasses, buttonMotion } from './Button';
import { track } from '../../lib/track';

export interface ProjectCardProps {
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  imageSrcSet?: string;
  imageSizes?: string;
  /** Intrinsic size of `imageUrl`, so the browser can reserve space before the image loads. */
  imageWidth: number;
  imageHeight: number;
  liveUrl?: string;
  githubUrl?: string;
  outcomes?: string;
}

export const ProjectCard = ({
  title,
  description,
  tags,
  imageUrl,
  imageSrcSet,
  imageSizes,
  imageWidth,
  imageHeight,
  liveUrl,
  githubUrl,
  outcomes,
}: ProjectCardProps) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group relative overflow-hidden rounded-xl bg-dark-lighter border border-white/5 transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-[0_0_30px_rgba(0,153,255,0.15)] flex flex-col h-full"
    >
      <div className="relative h-64 overflow-hidden bg-dark">
        <AnimatePresence>
          {!isLoaded && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white/5 motion-safe:animate-pulse"
            />
          )}
        </AnimatePresence>
        <img
          src={imageUrl}
          srcSet={imageSrcSet}
          sizes={imageSizes}
          width={imageWidth}
          height={imageHeight}
          alt={title}
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          className={`h-full w-full object-cover transition-[opacity,transform,filter] duration-700 md:group-hover:scale-110 grayscale-[50%] group-hover:grayscale-0 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-lighter to-transparent pointer-events-none" />
      </div>

      <div className="flex flex-col flex-grow p-6">
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-white/70 mb-4 flex-grow">{description}</p>
        
        {outcomes && (
          <p className="text-sm text-brand-soft mb-4 italic">"{outcomes}"</p>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 text-xs font-medium rounded-md bg-white/5 text-white/80 border border-white/10"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex gap-4 mt-auto">
          {liveUrl && (
            <motion.a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              {...buttonMotion}
              className={buttonClasses('primary', 'flex-1 gap-2')}
            >
              <ExternalLink size={18} aria-hidden="true" />
              <span>Live Demo</span>
            </motion.a>
          )}
          {githubUrl && (
            <motion.a
              href={githubUrl}
              onClick={() => track('project_click', { project_name: title, link_url: githubUrl })}
              target="_blank"
              rel="noopener noreferrer"
              {...buttonMotion}
              className={buttonClasses('secondary', 'flex-1 gap-2 overflow-hidden px-2')}
            >
              <Github size={18} className="flex-shrink-0" aria-hidden="true" />
              <span className="truncate">View Project</span>
            </motion.a>
          )}
        </div>
      </div>
    </motion.div>
  );
};
