import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { MotionValue } from 'motion/react';
import type { FavoriteBook } from '../data/portfolioData';
import './Bookshelf.css';

export interface BookshelfProps {
  books: FavoriteBook[];
  booksPerShelf?: number;
  morphProgress?: MotionValue<number>;
}

function BookCoverImg({ book }: { book: FavoriteBook }) {
  const [failed, setFailed] = useState(false);

  if (failed || !book.coverUrl) {
    return (
      <div
        className="book-inspector__fallback"
        style={{ backgroundColor: book.spineColor }}
      >
        <span className="book-inspector__fallback-author">{book.author}</span>
        <span className="book-inspector__fallback-title">{book.title}</span>
      </div>
    );
  }

  return (
    <img
      src={book.coverUrl}
      alt={`${book.title} by ${book.author} cover`}
      className="book-inspector__cover-img"
      onError={() => setFailed(true)}
    />
  );
}

export const Bookshelf: React.FC<BookshelfProps> = ({
  books,
  booksPerShelf = 6,
  morphProgress,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [closingBook, setClosingBook] = useState<FavoriteBook | null>(null);
  const [isPagesOpen, setIsPagesOpen] = useState(false);
  const [hasOpenedPages, setHasOpenedPages] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lastButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedId) ?? null,
    [books, selectedId]
  );

  const activeDisplayBook = selectedBook ?? closingBook;
  const isOpen = Boolean(selectedBook);

  const shelves = useMemo(() => {
    const rows: FavoriteBook[][] = [];
    for (let i = 0; i < books.length; i += booksPerShelf) {
      rows.push(books.slice(i, i + booksPerShelf));
    }
    return rows;
  }, [books, booksPerShelf]);

  const closeBook = useCallback(() => {
    if (!selectedBook) return;
    const prev = selectedBook;
    setIsPagesOpen(false);
    setHasOpenedPages(false);
    setClosingBook(prev);
    setSelectedId(null);

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setClosingBook(null);
      lastButtonRef.current?.focus();
    }, 460);
  }, [selectedBook]);

  const handleBookClick = (
    book: FavoriteBook,
    btnEl: HTMLButtonElement | null
  ) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (selectedId === book.id) {
      closeBook();
    } else {
      lastButtonRef.current = btnEl;
      setClosingBook(null);
      setIsPagesOpen(false);
      setHasOpenedPages(false);
      setSelectedId(book.id);
    }
  };

  const handleVolumeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!selectedBook) return;

    if (isPagesOpen) {
      setIsPagesOpen(false);
    } else if (!hasOpenedPages) {
      setIsPagesOpen(true);
      setHasOpenedPages(true);
    } else {
      closeBook();
    }
  };

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (isPagesOpen) {
          setIsPagesOpen(false);
        } else {
          closeBook();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, isPagesOpen, closeBook]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !morphProgress) return;

    const applyMorph = (p: number) => {
      const bookLight = Math.max(0, Math.min(1, (p - 0.14) / 0.4));
      const woodFade = Math.max(0, Math.min(1, (p - 0.22) / 0.38));
      el.style.setProperty('--book-light', bookLight.toFixed(4));
      el.style.setProperty('--wood-fade', woodFade.toFixed(4));
    };

    applyMorph(morphProgress.get());
    return morphProgress.on('change', applyMorph);
  }, [morphProgress]);

  const inspectorModal =
    activeDisplayBook &&
    createPortal(
      <div
        className={`book-inspector ${isOpen ? 'is-open' : 'is-closing'} ${isPagesOpen ? 'is-pages-open' : ''
          }`}
        role="dialog"
        aria-modal="true"
        aria-label={`${activeDisplayBook.title} by ${activeDisplayBook.author}`}
        onClick={closeBook}
      >
        <div className="book-inspector__dialog">
          <button
            type="button"
            className="book-inspector__volume"
            onClick={handleVolumeClick}
            aria-label={
              isPagesOpen
                ? `Close pages of ${activeDisplayBook.title}`
                : !hasOpenedPages
                  ? `Open ${activeDisplayBook.title} to read a quote`
                  : `Return ${activeDisplayBook.title} to shelf`
            }
            style={
              {
                '--spine-color': activeDisplayBook.spineColor,
                '--spine-ink': activeDisplayBook.textColor ?? '#efe9df',
              } as React.CSSProperties
            }
          >
            <span className="book-inspector__3d">
              {/* Hardcover Back Board */}
              <span className="book-inspector__back-cover" aria-hidden="true" />

              {/* 3D Spine Edge (flattens behind central binding when open) */}
              <span className="book-inspector__3d-spine" aria-hidden="true">
                <span className="book-inspector__3d-spine-title">
                  {activeDisplayBook.title}
                </span>
              </span>

              {/* 3D Cream Page Fore-Edge on Right */}
              <span className="book-inspector__3d-pages" aria-hidden="true" />

              {/* Right Inner Page (Quote & Author) */}
              <span className="book-inspector__page book-inspector__page--right">
                <span className="book-page__frame" aria-hidden="true" />
                <span className="book-page__content">
                  {activeDisplayBook.quote ? (
                    <>
                      <span className="book-page__open-mark" aria-hidden="true">
                        &ldquo;
                      </span>
                      <blockquote className="book-page__quote">
                        {activeDisplayBook.quote}
                      </blockquote>
                    </>
                  ) : (
                    <>
                      <span className="book-page__eyebrow">Note</span>
                      <p className="book-page__quote">
                        {activeDisplayBook.description ??
                          'A treasured favorite from the collection.'}
                      </p>
                    </>
                  )}
                  <span className="book-page__rule" aria-hidden="true" />
                  <cite className="book-page__quote-author">
                    {activeDisplayBook.author}
                  </cite>
                </span>
              </span>

              {/* Hinged Front Cover + Left Inner Page */}
              <span className="book-inspector__front-leaf">
                {/* Front Face: Complete Authentic Front Cover */}
                <span className="book-inspector__3d-cover">
                  <BookCoverImg book={activeDisplayBook} />
                  <span
                    className="book-inspector__cover-sheen"
                    aria-hidden="true"
                  />
                </span>

                {/* Back Face: Left Hardcover Board + Left Inner Page */}
                <span className="book-inspector__left-leaf-back">
                  <span
                    className="book-inspector__left-pages-edge"
                    aria-hidden="true"
                  />
                  <span className="book-inspector__page book-inspector__page--left">
                    <span className="book-page__frame" aria-hidden="true" />
                    <span className="book-page__content book-page__content--verso">
                      <span className="book-page__eyebrow">Ex Libris</span>
                      <span className="book-page__book-title">
                        {activeDisplayBook.title}
                      </span>
                      <span className="book-page__fleuron" aria-hidden="true">
                        <svg
                          width="28"
                          height="10"
                          viewBox="0 0 28 10"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
                          <path d="M14 1.5L17.2 5L14 8.5L10.8 5L14 1.5Z" stroke="currentColor" strokeWidth="0.9" fill="currentColor" fillOpacity="0.22" />
                          <line x1="18" y1="5" x2="28" y2="5" stroke="currentColor" strokeWidth="0.75" opacity="0.65" />
                        </svg>
                      </span>
                      <span className="book-page__book-by">
                        by {activeDisplayBook.author}
                      </span>
                    </span>
                  </span>
                </span>
              </span>
            </span>
          </button>

          <div
            className="book-inspector__caption"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="book-inspector__author">
              {activeDisplayBook.author}
            </span>
            <h4 className="book-inspector__title">
              {activeDisplayBook.title}
            </h4>
            <p className="book-inspector__hint">
              {isPagesOpen
                ? 'Click book or press Esc to close pages \u00B7 Click outside to return'
                : !hasOpenedPages
                  ? 'Click front cover to open \u00B7 Click outside to return to shelf'
                  : 'Click cover or press Esc to return to shelf'}
            </p>
          </div>
        </div>
      </div>,
      document.body
    );

  return (
    <div ref={rootRef} className="bookshelf-root">
      <div className="bookshelf-cabinet" role="list" aria-label="Favorite books">
        {shelves.map((row, rowIndex) => (
          <div key={rowIndex} className="shelf-tier">
            <div className="shelf-alcove">
              <div className="shelf-alcove__light" aria-hidden="true" />
              <div className="shelf-books-row">
                {row.map((book, bookIndex) => {
                  const isSelected = selectedId === book.id;
                  const spineWidth = book.thickness ?? 48;
                  const heightOffset = book.heightOffset ?? 0;
                  const slotOrder = rowIndex * booksPerShelf + bookIndex;

                  return (
                    <div
                      key={book.id}
                      role="listitem"
                      className="shelf-book-slot"
                      style={
                        {
                          '--slot-stagger': `${(slotOrder % 6) * 0.06}`,
                        } as React.CSSProperties
                      }
                    >
                      <button
                        type="button"
                        className={`shelf-book ${isSelected ? 'is-pulled' : ''}`}
                        aria-pressed={isSelected}
                        aria-label={`${book.title} by ${book.author}`}
                        onClick={(e) => handleBookClick(book, e.currentTarget)}
                        style={
                          {
                            '--spine-color': book.spineColor,
                            '--spine-ink': book.textColor ?? '#efe9df',
                            '--book-w': `${spineWidth}px`,
                            '--book-h-offset': `${heightOffset}px`,
                          } as React.CSSProperties
                        }
                      >
                        <span className="shelf-book__volume">
                          <span className="shelf-book__spine">
                            <span
                              className="shelf-book__band shelf-book__band--top"
                              aria-hidden="true"
                            />
                            <span className="shelf-book__spine-title">
                              {book.title}
                            </span>
                            <span className="shelf-book__spine-author">
                              {book.author.split(' ').slice(-1)[0]}
                            </span>
                            <span
                              className="shelf-book__band shelf-book__band--bottom"
                              aria-hidden="true"
                            />
                          </span>
                          <span
                            className="shelf-book__side-pages"
                            aria-hidden="true"
                          />
                          <span
                            className="shelf-book__top-pages"
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="shelf-plank" aria-hidden="true">
              <div className="shelf-plank__top" />
              <div className="shelf-plank__front" />
              <div className="shelf-plank__shadow" />
            </div>
          </div>
        ))}
      </div>

      {inspectorModal}
    </div>
  );
};

export default Bookshelf;
