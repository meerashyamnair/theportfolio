import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SKILL_CATEGORIES, SOFT_SKILLS } from '../data/portfolioData';
import Folder from './Folder';

interface FlightOffset {
  x: number;
  y: number;
  r: number;
}

const FAN_ANGLES = [-7, -2.5, 3, -5, 6.5];

function getFolderSize(): number {
  if (typeof window === 'undefined') return 1.24;
  if (window.matchMedia('(max-width: 640px)').matches) return 1.12;
  if (window.matchMedia('(max-width: 1024px)').matches) return 1.18;
  return 1.24;
}

export function SkillsSection() {
  const [activeCat, setActiveCat] = useState<string>('all');
  const [isOpen, setIsOpen] = useState(false);
  const [folderSize, setFolderSize] = useState<number>(getFolderSize);
  const [gridHeight, setGridHeight] = useState<number>(0);
  const [offsets, setOffsets] = useState<FlightOffset[]>([]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const hubRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const visibleCategories =
    activeCat === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((c) => c.id === activeCat);

  const measureFlight = useCallback(() => {
    const hubEl = hubRef.current;
    const gridEl = gridRef.current;
    if (!hubEl || !gridEl) return;

    const hubRect = hubEl.getBoundingClientRect();
    const hubX = hubRect.left + hubRect.width / 2;
    const hubY = hubRect.top + hubRect.height * 0.58;

    const nextOffsets: FlightOffset[] = visibleCategories.map((_, idx) => {
      const slotEl = slotRefs.current[idx];
      if (!slotEl) return { x: 0, y: -180, r: 0 };
      const r = slotEl.getBoundingClientRect();
      const slotX = r.left + r.width / 2;
      const slotY = r.top + r.height / 2;
      return {
        x: Math.round(hubX - slotX),
        y: Math.round(hubY - slotY),
        r: FAN_ANGLES[idx % FAN_ANGLES.length],
      };
    });

    setOffsets(nextOffsets);
    setGridHeight(gridEl.scrollHeight);
  }, [visibleCategories.length]);

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 640px)');
    const tabletMq = window.matchMedia('(max-width: 1024px)');
    const sync = () => setFolderSize(getFolderSize());
    mobileMq.addEventListener('change', sync);
    tabletMq.addEventListener('change', sync);
    return () => {
      mobileMq.removeEventListener('change', sync);
      tabletMq.removeEventListener('change', sync);
    };
  }, []);

  useLayoutEffect(() => {
    measureFlight();
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const ro = new ResizeObserver(measureFlight);
    ro.observe(gridEl);
    window.addEventListener('resize', measureFlight);
    document.fonts?.ready.then(measureFlight);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureFlight);
    };
  }, [measureFlight, folderSize, activeCat]);

  return (
    <section id="skills" className="section-block skills-section">
      <div className="container">
        <div className="section-header section-header--split" data-reveal>
          <div>
            <span className="section-number">02 · Capabilities</span>
            <h2 className="section-title">Technical Skills</h2>
          </div>

          <div
            className="skills-filter"
            role="tablist"
            aria-label="Filter skills by category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCat === 'all'}
              className={`filter-pill ${activeCat === 'all' ? 'is-active' : ''}`}
              onClick={() => setActiveCat('all')}
            >
              All
            </button>
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCat === cat.id}
                className={`filter-pill ${activeCat === cat.id ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveCat(cat.id);
                  setIsOpen(true);
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={stageRef}
          className={`skills-folder-stage ${isOpen ? 'is-open' : ''}`}
        >
          <div className="skills-folder-hub" data-reveal>
            <div ref={hubRef} className="skills-folder-anchor">
              <Folder
                label={`Technical Skills · ${visibleCategories.length}`}
                mode="flap"
                variant="solid"
                color="#3B241C"
                paperColor="#0A0A0A"
                tabPosition="center"
                size={folderSize}
                openOn="hover"
                open={isOpen}
                onOpenChange={setIsOpen}
                stayOpenWithinRef={stageRef}
                items={visibleCategories.map((cat) => ({ title: cat.label }))}
                draggable={false}
                zoomOnClick={false}
                peek={true}
                intro={false}
                tilt={0.45}
                bounce={0.32}
                speed={1}
                closeOnOutsideClick={true}
                theme="dark"
                className="folder--single-hub"
              />
            </div>

            <p className="skills-folder-caption" aria-hidden={isOpen}>
              Hover or tap folder to reveal all {visibleCategories.length} skill
              {visibleCategories.length === 1 ? ' card' : ' cards'}
            </p>
          </div>

          <div
            className={`skills-grid-collapse ${isOpen ? 'is-open' : ''}`}
            style={{ height: isOpen ? `${gridHeight}px` : '0px' }}
            aria-hidden={!isOpen}
          >
            <div ref={gridRef} className="skills-grid">
              {visibleCategories.map((category, idx) => {
                const catIndex = SKILL_CATEGORIES.findIndex(
                  (c) => c.id === category.id
                );
                const displayIndex = catIndex >= 0 ? catIndex + 1 : idx + 1;
                const offset = offsets[idx] ?? { x: 0, y: -180, r: 0 };

                return (
                  <div
                    key={category.id}
                    ref={(el) => {
                      slotRefs.current[idx] = el;
                    }}
                    className="skill-card-slot"
                  >
                    <div
                      className={`skill-card-mover ${isOpen ? 'is-open' : ''}`}
                      style={
                        {
                          '--from-x': `${offset.x}px`,
                          '--from-y': `${offset.y}px`,
                          '--from-r': `${offset.r}deg`,
                          '--stagger': `${idx * 45}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <article className="skill-card">
                        <div className="skill-card__top">
                          <span className="skill-card__index">
                            {String(displayIndex).padStart(2, '0')}
                          </span>
                          <h3 className="skill-card__title">{category.label}</h3>
                        </div>

                        <ul className="skill-tags">
                          {category.items.map((skill) => (
                            <li key={skill} className="skill-tag">
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </article>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="soft-skills-bar" data-reveal>
          <span className="soft-skills-bar__label">
            Interpersonal &amp; Approach
          </span>
          <div className="soft-skills-bar__items">
            {SOFT_SKILLS.map((item) => (
              <span key={item} className="soft-skill-item">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
