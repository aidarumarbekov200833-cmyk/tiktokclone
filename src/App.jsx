import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import './assets/css/style.css';
import { generateComments } from './utils/commentsGenerator';

// Контекст звука (создаем прямо здесь, чтобы не плодить файлы, если тебе так удобнее)
const AudioContext = React.createContext();
const AudioProvider = ({ children }) => {
    const [isMuted, setIsMuted] = useState(true);
    const [volume, setVolume] = useState(0.5);
    const toggleMute = () => setIsMuted(prev => !prev);
    return (
        <AudioContext.Provider value={{ isMuted, setIsMuted, volume, setVolume, toggleMute }}>
            {children}
        </AudioContext.Provider>
    );
};
const useAudio = () => React.useContext(AudioContext);

// !!! ВАЖНО: Убедитесь, что эти файлы существуют в папке src
import PrivacyPage from './PrivacyPage';
import SubscriptionsPage from './SubscriptionsPage';
import TermsPage from './TermsPage';
import ExplorePage from './ExplorePage';
import { searchVideos } from './utils/apiService';
import {
    Home, Compass, Users, Tv, PlusSquare, User, MoreHorizontal,
    Search, Plus, Music, Volume2, VolumeX, X,
    Smartphone, ChevronDown as ChevronDownSmall, QrCode,
    RefreshCw, Send, Link, Code, Facebook, MessageCircle, ArrowLeft
} from 'lucide-react';

/* === ГЕНЕРАЦИЯ ДАННЫХ === */
const commentsData = generateComments(300);
const FALLBACK_AVATAR = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";

/* === TOAST УВЕДОМЛЕНИЕ === */
const Toast = ({ message }) => (
    <div className="toast-notification">
        {message}
    </div>
);

/* === МОДАЛЬНОЕ ОКНО ВХОДА === */
const LoginModal = ({ onClose, onPrivacyClick, onTermsClick }) => {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-modal-btn" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="modal-header">
                    <h2>Войти в TikTok</h2>
                </div>

                <div className="modal-body">
                    <button className="login-btn-option">
                        <div className="login-btn-icon"><QrCode size={20} /></div>
                        <span className="login-btn-text">Введите QR-код</span>
                    </button>
                    <button className="login-btn-option">
                        <div className="login-btn-icon"><User size={20} /></div>
                        <span className="login-btn-text">Введите телефон / почту / имя</span>
                    </button>
                    <button className="login-btn-option">
                        <div className="login-btn-icon">
                            <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
                        </div>
                        <span className="login-btn-text">Продолжить с Google</span>
                    </button>
                    <button className="login-btn-option">
                        <div className="login-btn-icon">
                            <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#1877F2" d="M24 0C10.74 0 0 10.74 0 24c0 11.99 8.77 21.97 20.25 23.77V29.56h-6.09v-5.56h6.09v-5.28c0-6.01 3.58-9.34 9.07-9.34 2.62 0 5.36.47 5.36.47v5.9h-3.01c-2.98 0-3.91 1.85-3.91 3.75v4.5h6.64l-1.06 5.56h-5.58v18.21C39.23 45.97 48 35.99 48 24c0-13.26-10.74-24-24-24z"/></svg>
                        </div>
                        <span className="login-btn-text">Продолжить с Facebook</span>
                    </button>
                    <button className="login-btn-option">
                        <div className="login-btn-icon">
                            <svg width="20" height="20" viewBox="0 0 384 512" fill="white"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 52.3-11.4 69.5-34.3z"/></svg>
                        </div>
                        <span className="login-btn-text">Продолжить с Apple</span>
                    </button>
                </div>

                <div className="modal-footer">
                    <p>
                        Продолжая пользоваться аккаунтом, относящимся к региону <strong>Казахстан</strong>, вы принимаете <span className="link-text-btn" onClick={onTermsClick}>Условия использования</span> и подтверждаете, что ознакомились с документом <span className="link-text-btn" onClick={onPrivacyClick}>Политика конфиденциальности</span>.
                    </p>
                    <div className="modal-signup-prompt">
                        Ещё нет аккаунта? <span className="signup-link">Регистрация</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* === ОБНОВЛЕННАЯ ПАНЕЛЬ ПОИСКА === */
const SearchDrawer = ({ isOpen, onClose, history, onSearchSave }) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const inputRef = useRef(null);
    const NEW_LOGO_URL = "https://thumbs.dreamstime.com/b/tik-tok-tiktok-211007983.jpg";

    useEffect(() => {
        if (isOpen && inputRef.current) setTimeout(() => inputRef.current.focus(), 100);
    }, [isOpen]);

    useEffect(() => {
        if (query.trim() === '') {
            setSuggestions([]);
            setIsLoading(false);
            return;
        }
        const timer = setTimeout(async () => {
            setIsLoading(true);
            try {
                const results = await searchVideos(query);
                setSuggestions(results);
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [query]);

    const handleClear = () => { setQuery(''); inputRef.current.focus(); };

    // Новая функция выбора
    const handleSelect = (term) => {
        setQuery(term);
        onSearchSave(term);
    };

    return (
        <div className={`search-panel ${isOpen ? 'open' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="search-panel-sidebar">
                <div className="mini-logo-container" onClick={onClose}>
                    <img src={NEW_LOGO_URL} alt="TikTok" className="mini-logo-img" />
                </div>
                <div className="mini-nav-item" onClick={onClose}><Home size={28} strokeWidth={2} /></div>
                <div className="mini-nav-item" onClick={onClose}><Compass size={26} strokeWidth={2} /></div>
                <div className="mini-nav-item" onClick={onClose}><Users size={26} strokeWidth={2} /></div>
                <div className="mini-nav-item" onClick={onClose}><Tv size={26} strokeWidth={2} /></div>
                <div className="mini-nav-item active"><Search size={28} strokeWidth={3} /></div>
                <div className="mini-nav-item" onClick={onClose}><User size={26} strokeWidth={2} /></div>
            </div>

            <div className="search-panel-content">
                <div className="search-content-header">
                    <div className="search-header-title">Поиск</div>
                    <button className="search-close-circle" onClick={onClose}><X size={24} /></button>
                </div>
                <div className="search-input-container">
                    <div className="search-input-box">
                        <Search size={18} color="#8a8b91" style={{minWidth: 18}} />
                        <input
                            ref={inputRef}
                            type="text"
                            className="search-real-input"
                            placeholder="Поиск"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            style={{marginLeft: 10}}
                        />
                        {isLoading ? (
                            <div className="input-loader"><RefreshCw size={14} className="spin-anim" /></div>
                        ) : (
                            <button className={`input-clear-btn ${query ? 'visible' : ''}`} onClick={handleClear}><X size={14} color="white" strokeWidth={3} /></button>
                        )}
                    </div>
                </div>
                <div className="search-results-list">
                    {/* ДОБАВЛЕНА ИСТОРИЯ */}
                    {!isLoading && query === '' && history.length > 0 && (
                        <div className="search-history">
                            <div className="history-title">Недавнее</div>
                            {history.map((h, i) => (
                                <div key={i} className="result-item" onClick={() => handleSelect(h)}>
                                    <div className="result-text">{h}</div>
                                </div>
                            ))}
                        </div>
                    )}
                    {!isLoading && query === '' && history.length === 0 && <div style={{color: '#8a8b91', padding: '20px 24px', fontSize: 14}}>Введите запрос для поиска</div>}
                    {!isLoading && query !== '' && suggestions.length === 0 && <div style={{color: '#8a8b91', padding: '20px 24px', fontSize: 14}}>Ничего не найдено по запросу «{query}»</div>}
                    {!isLoading && suggestions.map((item, index) => (
                        <div className="result-item" key={index} onClick={() => handleSelect(item)}>
                            <div className="result-icon"><Search size={16} /></div>
                            <div className="result-text">{item}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

/* === МОДАЛКА ВСТАВКИ КОДА (EMBED) === */
const EmbedModal = ({ onClose, videoUrl, videoId, username }) => {
    const embedCode = `<blockquote class="tiktok-embed" cite="${videoUrl}" data-video-id="${videoId}" style="max-width: 605px;min-width: 325px;" > <section> <a target="_blank" title="@${username}" href="https://www.tiktok.com/@${username}?refer=embed">@${username}</a> </section> </blockquote> <script async src="https://www.tiktok.com/embed.js"></script>`;
    const handleCopyCode = () => { navigator.clipboard.writeText(embedCode); onClose(); };
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="embed-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="embed-header">
                    <div className="embed-title">Вставка видео</div>
                    <button className="close-modal-btn" onClick={onClose} style={{position: 'static'}}><X size={24} /></button>
                </div>
                <div className="embed-body">
                    <div className="embed-instruction">Скопируйте код, чтобы вставить это в видео</div>
                    <textarea className="embed-code-box" readOnly value={embedCode} onClick={(e) => e.target.select()} />
                    <button className="btn-copy-embed" onClick={handleCopyCode}>Копировать код</button>
                    <div className="embed-footer-text">Вставляя это видео на свою страницу, вы принимаете наши <a href="#">Условия использования</a> и подтверждаете, что прочитали и поняли <a href="#">Политику конфиденциальности</a>.</div>
                </div>
            </div>
        </div>
    );
};

/* === МОДАЛЬНОЕ ОКНО ПОДЕЛИТЬСЯ === */
const ShareModal = ({ onClose, onLogin, onCopy, onEmbed, onShareSocial }) => {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="share-modal-wrapper" onClick={(e) => e.stopPropagation()}>
                <div className="share-header">
                    <div className="share-title">Поделиться</div>
                    <button className="share-close-btn" onClick={onClose}><X size={16} /></button>
                </div>
                <div className="share-body">
                    <div className="share-grid">
                        <div className="share-item" onClick={onLogin}><div className="share-icon-circle share-repost"><RefreshCw size={28} color="white" /></div><span className="share-label">Репост</span></div>
                        <div className="share-item" onClick={onLogin}><div className="share-icon-circle share-friends"><Send size={28} color="white" style={{marginLeft: -2}} /></div><span className="share-label">Отправить друзьям</span></div>
                        <div className="share-item" onClick={onCopy}><div className="share-icon-circle share-copy"><Link size={28} color="white" /></div><span className="share-label">Copy</span></div>
                        <div className="share-item" onClick={() => onShareSocial('whatsapp')}><div className="share-icon-circle share-whatsapp"><MessageCircle size={28} color="white" /></div><span className="share-label">WhatsApp</span></div>
                        <div className="share-item" onClick={onEmbed}><div className="share-icon-circle share-embed"><Code size={28} color="white" /></div><span className="share-label">Вставка</span></div>
                        <div className="share-item" onClick={() => onShareSocial('facebook')}><div className="share-icon-circle share-facebook"><Facebook size={28} color="white" /></div><span className="share-label">Facebook</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* === СКЕЛЕТОНЫ === */
const AppSkeleton = () => (
    <div className="app-skeleton">
        <div className="skeleton-top-nav"></div>
        <div className="skeleton-nav-buttons"><div className="skeleton-nav-circle"></div><div className="skeleton-nav-circle"></div></div>
        <div className="skeleton-sidebar-col">
            <div className="skeleton-rect" style={{ height: '40px', width: '40px', borderRadius: '50%', marginBottom: '20px' }}></div>
            <div className="skeleton-rect" style={{ height: '36px', width: '100%', borderRadius: '18px', marginBottom: '20px' }}></div>
            {Array.from({ length: 7 }).map((_, i) => (<div key={i} className="skeleton-rect" style={{ height: '30px', width: '80%' }}></div>))}
            <div className="skeleton-rect" style={{ height: '48px', width: '100%', marginTop: 'auto', borderRadius: '4px' }}></div>
        </div>
        <div className="skeleton-main-col">
            <div className="skeleton-phone"></div>
            <div className="skeleton-actions-col">
                {Array.from({ length: 5 }).map((_, i) => (<div key={i} className="skeleton-circle"></div>))}
            </div>
        </div>
    </div>
);

const CommentSkeleton = () => (
    <div className="skeleton-item">
        <div className="skeleton-avatar"></div>
        <div className="skeleton-content"><div className="skeleton-line short"></div><div className="skeleton-line long"></div></div>
    </div>
);

/* === КОМПОНЕНТ ЛАЙКА === */
const CommentLike = ({ initialLikes }) => {
    const [isLiked, setIsLiked] = useState(false);
    const [count, setCount] = useState(initialLikes);
    const isNumber = typeof initialLikes === 'number';

    const handleLike = (e) => {
        e.stopPropagation();
        if (isLiked) {
            setIsLiked(false);
            if (isNumber) setCount(prev => prev - 1);
        } else {
            setIsLiked(true);
            if (isNumber) setCount(prev => prev + 1);
        }
    };

    return (
        <div className="comment-like-container" onClick={handleLike}>
            <svg width="20" height="20" viewBox="0 0 48 48" fill="none" style={{transform: isLiked ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.2s'}}>
                <path d="M15 8C8.92487 8 4 12.9249 4 19C4 30 17 40 24 42.3262C31 40 44 30 44 19C44 12.9249 39.0751 8 33 8C29.2797 8 25.9907 9.8469 24 12.6738C22.0093 9.8469 18.7203 8 15 8Z"
                      fill={isLiked ? "#fe2c55" : "none"}
                      stroke={isLiked ? "#fe2c55" : "#8a8b91"}
                      strokeWidth="4"/>
            </svg>
            <span className={`comment-like-count ${isLiked ? 'liked' : ''}`}>{count}</span>
        </div>
    );
};

/* === КОМПОНЕНТ КОММЕНТАРИЯ === */
const CommentItem = memo(({ comment, onLogin }) => {
    const [visibleReplies, setVisibleReplies] = useState(0);
    const totalReplies = comment.repliesList?.length || 0;
    const BATCH_SIZE = 3;

    const handleShowMore = () => { setVisibleReplies(prev => Math.min(prev + BATCH_SIZE, totalReplies)); };
    const handleImageError = (e) => { e.target.onerror = null; e.target.src = FALLBACK_AVATAR; };

    return (
        <div className="comment-item-wrapper">
            <div className="comment-item">
                <img src={comment.avatar} alt="" className="comment-avatar" onError={handleImageError} />
                <div className="comment-content">
                    <div className="comment-user">{comment.user}</div>
                    <div className="comment-text">{comment.text}</div>
                    <div className="comment-meta">
                        <span className="comment-date">{comment.date}</span>
                        <span className="comment-reply" onClick={onLogin}>Ответить</span>
                    </div>
                </div>
                <CommentLike initialLikes={comment.likes} />
            </div>
            {visibleReplies > 0 && (
                <div className="replies-list">
                    {comment.repliesList.slice(0, visibleReplies).map(reply => (
                        <div className="comment-item reply-item" key={reply.id}>
                            <img src={reply.avatar} alt="" className="comment-avatar small" onError={handleImageError} />
                            <div className="comment-content">
                                <div className="comment-user">{reply.user}</div>
                                <div className="comment-text">{reply.text}</div>
                                <div className="comment-meta">
                                    <span className="comment-date">{reply.date}</span>
                                    <span className="comment-reply" onClick={onLogin}>Ответить</span>
                                </div>
                            </div>
                            <CommentLike initialLikes={reply.likes} />
                        </div>
                    ))}
                </div>
            )}
            {totalReplies > 0 && visibleReplies < totalReplies && (
                <div className="view-replies-wrapper">
                    <div className="view-replies" onClick={handleShowMore}>
                        <div className="view-replies-line"></div>
                        <span>{visibleReplies === 0 ? `Просмотреть ответы (${totalReplies})` : `Посмотреть еще`}</span>
                        <ChevronDownSmall size={14} style={{ marginLeft: 2, transform: 'translateY(1px)' }} />
                    </div>
                </div>
            )}
        </div>
    );
});

/* === КОМПОНЕНТ ПЛЕЕРА === */
const VideoPlayer = ({ video, isActive, isCommentsOpen, toggleComments, closeComments, onLogin, onShare }) => {
    const videoRef = useRef(null);
    const commentsListRef = useRef(null);

    // ВНЕДРЕН ГЛОБАЛЬНЫЙ ЗВУК
    const { isMuted, volume, toggleMute } = useAudio();

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [isScrubbing, setIsScrubbing] = useState(false);
    const [showControls, setShowControls] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(video.stats.likes);
    const [hearts, setHearts] = useState([]);
    const [visibleCommentsCount, setVisibleCommentsCount] = useState(0);
    const [wasPlaying, setWasPlaying] = useState(false);
    const clickTimeoutRef = useRef(null);
    const controlsTimeoutRef = useRef(null);

    // ВНЕДРЕН INTERSECTION OBSERVER ДЛЯ АВТОПЛЕЯ
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    videoRef.current?.play().catch(() => {});
                    setIsPlaying(true);
                } else {
                    videoRef.current?.pause();
                    setIsPlaying(false);
                }
            },
            { threshold: 0.6 }
        );
        if (videoRef.current) observer.observe(videoRef.current);
        return () => observer.disconnect();
    }, []);

    // СИНХРОНИЗАЦИЯ С ГЛОБАЛЬНЫМ ЗВУКОМ
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.muted = isMuted;
            videoRef.current.volume = volume;
        }
    }, [isMuted, volume]);

    useEffect(() => {
        let timer;
        if (isCommentsOpen) {
            setVisibleCommentsCount(0);
            timer = setTimeout(() => { setVisibleCommentsCount(15); }, 400);
        } else {
            timer = setTimeout(() => { setVisibleCommentsCount(0); }, 1000);
        }
        return () => clearTimeout(timer);
    }, [isCommentsOpen]);

    const handleScrollComments = (e) => {
        const { scrollTop, scrollHeight, clientHeight } = e.target;
        if (scrollTop + clientHeight >= scrollHeight - 100) {
            if (visibleCommentsCount < commentsData.length && visibleCommentsCount > 0) {
                setVisibleCommentsCount(prev => Math.min(prev + 20, commentsData.length));
            }
        }
    };

    const handleTimeUpdate = useCallback(() => {
        if (!isScrubbing && videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
            if (videoRef.current.duration !== duration) setDuration(videoRef.current.duration || 0);
        }
    }, [isScrubbing, duration]);

    const handleVideoClick = (e) => {
        e.stopPropagation();
        if (clickTimeoutRef.current) {
            clearTimeout(clickTimeoutRef.current);
            clickTimeoutRef.current = null;
            return;
        }
        clickTimeoutRef.current = setTimeout(() => {
            setShowControls(true);
            if (videoRef.current) {
                if (videoRef.current.paused) {
                    videoRef.current.play();
                    setIsPlaying(true);
                } else {
                    videoRef.current.pause();
                    setIsPlaying(false);
                }
            }
            if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
            controlsTimeoutRef.current = setTimeout(() => { setShowControls(false); }, 800);
            clickTimeoutRef.current = null;
        }, 250);
    };

    const handleBackgroundClick = () => { if (isCommentsOpen) closeComments(); };

    const handleDoubleClick = (e) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const newHeartId = Date.now();
        setHearts(prev => [...prev, { id: newHeartId, x, y }]);
        setTimeout(() => { setHearts(prev => prev.filter(heart => heart.id !== newHeartId)); }, 1000);
    };

    const handleCommentsClick = (e) => { e.stopPropagation(); toggleComments(); };

    const handleScrubStart = (e) => {
        e.stopPropagation();
        setWasPlaying(isPlaying);
        if(videoRef.current) videoRef.current.pause();
        setIsPlaying(false);
        setIsScrubbing(true);
    };
    const handleScrubChange = (e) => {
        e.stopPropagation();
        const newTime = parseFloat(e.target.value);
        setCurrentTime(newTime);
        if(videoRef.current) videoRef.current.currentTime = newTime;
    };
    const handleScrubEnd = (e) => {
        e.stopPropagation();
        setIsScrubbing(false);
        if (wasPlaying && videoRef.current) {
            videoRef.current.play().catch(() => {});
            setIsPlaying(true);
        }
    };

    const handleVolumeChange = (e) => {
        e.stopPropagation();
        const newVol = parseFloat(e.target.value);

        // 1. Обновляем глобальное состояние (для следующих видео)
        setVolume(newVol);

        // 2. Обновляем текущее видео
        if (videoRef.current) {
            videoRef.current.volume = newVol;
            videoRef.current.muted = newVol === 0;
        }

        // 3. Если громкость > 0, выключаем Mute автоматически
        if (newVol > 0) {
            setIsMuted(false);
        } else {
            setIsMuted(true);
        }
    };

    const formatTime = (time) => {
        if (isNaN(time)) return "00:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    const formatNumber = (num) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    const progressPercent = duration ? (currentTime / duration) * 100 : 0;

    return (
        <div className="video-post">
            <div className="video-main-area" onClick={handleBackgroundClick}>
                <div
                    className="video-wrapper"
                    onClick={handleVideoClick}
                    onDoubleClick={handleDoubleClick}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <div className="floating-hearts-container">
                        {hearts.map(heart => (
                            <div key={heart.id} className="floating-heart" style={{ left: heart.x, top: heart.y }}>
                                <svg width="80" height="80" viewBox="0 0 48 48" fill="none"><path d="M15 8C8.92487 8 4 12.9249 4 19C4 30 17 40 24 42.3262C31 40 44 30 44 19C44 12.9249 39.0751 8 33 8C29.2797 8 25.9907 9.8469 24 12.6738C22.0093 9.8469 18.7203 8 15 8Z" fill="#fe2c55" /></svg>
                            </div>
                        ))}
                    </div>

                    <div className={`play-pause-overlay ${showControls ? 'visible' : ''}`}>
                        {isPlaying ? (
                            <svg width="60" height="60" viewBox="0 0 24 24" fill="white" style={{ opacity: 0.9 }}><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
                        ) : (
                            <svg width="52" height="52" viewBox="0 0 24 24" fill="white" style={{ opacity: 0.9, marginLeft: 6 }}><path d="M5 3l14 9-14 9V3z" /></svg>
                        )}
                    </div>

                    {isScrubbing && (<div className="scrubbing-overlay">{formatTime(currentTime)} / {formatTime(duration)}</div>)}

                    <video
                        ref={videoRef}
                        src={video.video_url}
                        className="video-element"
                        loop
                        muted={isMuted}
                        playsInline
                        onTimeUpdate={handleTimeUpdate}
                        onLoadedMetadata={(e) => setDuration(e.target.duration)}
                    />

                    <div className={`volume-container ${isHovered ? 'visible' : ''}`} onClick={(e) => e.stopPropagation()}>
                        <div className="volume-slider-wrapper">
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.05"
                                // Важно: если звук выключен (muted), ползунок должен быть на 0
                                value={isMuted ? 0 : volume}
                                onChange={handleVolumeChange}
                                className="volume-slider"
                            />
                        </div>
                        <button className="volume-btn" onClick={(e) => { e.stopPropagation(); toggleMute(); }}>
                            {isMuted ? <VolumeX size={28} color="white" /> : <Volume2 size={28} color="white" />}
                        </button>
                    </div>

                    <div className="progress-container" onClick={(e) => e.stopPropagation()}>
                        <div className="progress-bg"></div>
                        <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
                        <div className="progress-thumb" style={{ left: `${progressPercent}%` }}></div>
                        <input type="range" min="0" max={duration || 100} step="0.01" value={currentTime} className="progress-input-hidden" onMouseDown={handleScrubStart} onChange={handleScrubChange} onMouseUp={handleScrubEnd} onTouchStart={handleScrubStart} onTouchEnd={handleScrubEnd} />
                    </div>

                    <div className={`video-overlay ${isScrubbing ? 'hidden' : ''}`}>
                        <div className="author-name">{video.author.username}</div>
                        <div className="video-desc">{video.description}</div>
                        <div className="music-row"><Music size={14} style={{ marginRight: 6 }} /> {video.music}</div>
                    </div>
                </div>

                <div className="actions-sidebar" onClick={(e) => e.stopPropagation()}>
                    <div className="avatar-container" onClick={onLogin}><img src={video.author.avatar_url} alt="avatar" className="avatar" /><div className="follow-plus"><Plus size={12} color="white" /></div></div>
                    <div className="action-btn" onClick={onLogin}>
                        <div className="icon-circle">
                            <svg width="28" height="28" viewBox="0 0 48 48" fill="none" style={{ transition: 'transform 0.2s', transform: isLiked ? 'scale(1.1)' : 'scale(1)' }}><path d="M15 8C8.92487 8 4 12.9249 4 19C4 30 17 40 24 42.3262C31 40 44 30 44 19C44 12.9249 39.0751 8 33 8C29.2797 8 25.9907 9.8469 24 12.6738C22.0093 9.8469 18.7203 8 15 8Z" fill={isLiked ? "#fe2c55" : "white"} /></svg>
                        </div>
                        <span className="action-label">{formatNumber(likeCount)}</span>
                    </div>
                    <div className="action-btn" onClick={handleCommentsClick}>
                        <div className="icon-circle">
                            <svg width="26" height="26" viewBox="0 0 48 48" fill="white"><path fillRule="evenodd" clipRule="evenodd" d="M24 4C14.0589 4 6 11.1634 6 20C6 24.9756 8.35821 29.3246 12.1817 32.2287C12.338 32.3475 12.4286 32.5323 12.4286 32.7291V38.761C12.4286 39.6732 13.4428 40.218 14.218 39.7223L20.899 35.4497C21.1147 35.3117 21.3662 35.2474 21.6212 35.2676C22.3995 35.3292 23.1925 35.3636 24 35.3636C33.9411 35.3636 42 28.1966 42 20C42 11.1634 33.9411 4 24 4ZM14 21C14 19.8954 14.8954 19 16 19C17.1046 19 18 19.8954 18 21C18 22.1046 17.1046 23 16 23C14.8954 23 14 22.1046 14 21ZM24 19C22.8954 19 22 19.8954 22 21C22 22.1046 22.8954 23 24 23C25.1046 23 26 22.1046 26 21C26 19.8954 25.1046 19 24 19ZM32 19C30.8954 19 30 19.8954 30 21C30 22.1046 30.8954 23 32 23C33.1046 23 34 22.1046 34 21C34 19.8954 33.1046 19 32 19Z"/></svg>
                        </div>
                        <span className="action-label">{formatNumber(video.stats.comments)}</span>
                    </div>
                    <div className="action-btn" onClick={(e) => { e.stopPropagation(); onLogin(); }}>
                        <div className="icon-circle">
                            <svg width="26" height="26" viewBox="0 0 48 48" fill="none"><path d="M10 8C10 5.79086 11.7909 4 14 4H34C36.2091 4 38 5.79086 38 8V42.3663C38 43.5186 36.6094 44.0984 35.7903 43.2877L24 31.6198L12.2097 43.2877C11.3906 44.0984 10 43.5186 10 42.3663V8Z" fill="white" /></svg>
                        </div>
                        <span className="action-label">{formatNumber(video.stats.shares)}</span>
                    </div>
                    <div className="action-btn" onClick={(e) => { e.stopPropagation(); onShare(); }}>
                        <div className="icon-circle">
                            <svg width="28" height="28" viewBox="0 0 48 48" fill="white">
                                <path d="M41.8 22.3L27.6 8.9C26.8 8.2 25.5 8.7 25.5 9.8V16.5C12.9 16.5 4.1 23.2 2.8 34.7C2.7 35.6 3.8 36.1 4.4 35.4C7 32.5 11.1 29.8 17.2 29.1C19.9 28.8 22.6 28.7 25.4 28.7V36.1C25.4 37.2 26.7 37.7 27.5 37L41.6 23.6C42.2 23 42.2 22 41.8 22.3Z" />
                            </svg>
                        </div>
                        <span className="action-label">{formatNumber(video.stats.shares)}</span>
                    </div>
                    <div className="music-disc">
                        <img src={video.music_cover || video.author.avatar_url} alt="music" className="music-disc-img" />
                    </div>
                </div>
            </div>

            <div className={`comments-panel ${isCommentsOpen ? 'open' : ''}`} onClick={(e) => e.stopPropagation()}>
                <div className="comments-header">
                    <div className="comments-title">Комментарии ({video.stats.comments})</div>
                    <div className="close-btn" onClick={closeComments}><X size={20} /></div>
                </div>
                <div className="comments-list" ref={commentsListRef} onScroll={handleScrollComments}>
                    {visibleCommentsCount === 0 && isCommentsOpen ? (
                        Array.from({ length: 10 }).map((_, i) => <CommentSkeleton key={i} />)
                    ) : (
                        commentsData.slice(0, visibleCommentsCount).map((comment) => (
                            <CommentItem key={comment.id} comment={comment} onLogin={onLogin} />
                        ))
                    )}
                    {visibleCommentsCount > 0 && visibleCommentsCount < commentsData.length && (
                        <div style={{ padding: '10px 0' }}><CommentSkeleton /></div>
                    )}
                </div>
                <div className="comments-footer">
                    <button className="login-to-comment" onClick={onLogin}>Войти, чтобы прокомментировать</button>
                </div>
            </div>
        </div>
    );
};

/* === ОСНОВНОЕ ПРИЛОЖЕНИЕ === */
function AppContent() {
    const [videos, setVideos] = useState([]);
    const [activeVideoId, setActiveVideoId] = useState(null);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isEmbedModalOpen, setIsEmbedModalOpen] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [activePage, setActivePage] = useState('feed');
    const feedRef = useRef(null);
    const LIMIT = 5;

    // ВНЕДРЕНА ИСТОРИЯ ПОИСКА
    const [searchHistory, setSearchHistory] = useState(() => {
        const saved = localStorage.getItem('searchHistory');
        return saved ? JSON.parse(saved) : [];
    });

    const handleSearchSave = (term) => {
        const newHistory = [term, ...searchHistory.filter(h => h !== term)].slice(0, 5);
        setSearchHistory(newHistory);
        localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    };

    const fetchVideos = async (pageToLoad) => {
        try {
            if (pageToLoad === 1) setIsLoading(true);
            else setIsFetchingMore(true);
            const response = await fetch(`https://8ef68bf520424b69.mokky.dev/videos?page=${pageToLoad}&limit=${LIMIT}`);
            const data = await response.json();
            const newVideos = Array.isArray(data) ? data : (data.items || []);
            if (newVideos.length < LIMIT) setHasMore(false);
            if (pageToLoad === 1) {
                setVideos(newVideos);
                if (newVideos.length > 0) setActiveVideoId(newVideos[0].id);
            } else {
                setVideos(prev => [...prev, ...newVideos]);
            }
        } catch (error) {
            console.error("Ошибка загрузки видео:", error);
        } finally {
            setIsLoading(false);
            setIsFetchingMore(false);
        }
    };

    useEffect(() => { fetchVideos(1); }, []);
    useEffect(() => { if (page > 1) { fetchVideos(page); } }, [page]);

    const toggleComments = () => setIsCommentsOpen(prev => !prev);
    const closeComments = () => setIsCommentsOpen(false);
    const openLoginModal = () => setIsLoginModalOpen(true);
    const closeLoginModal = () => setIsLoginModalOpen(false);
    const openShareModal = () => setIsShareModalOpen(true);
    const closeShareModal = () => setIsShareModalOpen(false);
    const openSearch = () => setIsSearchOpen(true);
    const closeSearch = () => setIsSearchOpen(false);
    const openEmbedModal = () => { setIsShareModalOpen(false); setIsEmbedModalOpen(true); };
    const closeEmbedModal = () => setIsEmbedModalOpen(false);

    const handleCopyLink = () => {
        const video = videos.find(v => v.id === activeVideoId);
        if (video) {
            navigator.clipboard.writeText(`https://www.tiktok.com/@${video.author.username}/video/${video.id}`);
            setShowToast(true);
            setIsShareModalOpen(false);
            setTimeout(() => setShowToast(false), 2000);
        }
    };

    const handleShareSocial = (platform) => {
        const video = videos.find(v => v.id === activeVideoId);
        if (!video) return;
        const url = encodeURIComponent(`https://www.tiktok.com/@${video.author.username}/video/${video.id}?is_from_webapp=1&sender_device=pc`);
        let link = "";
        if (platform === 'whatsapp') link = `https://api.whatsapp.com/send/?text=${url}&type=custom_url&app_absent=0`;
        else if (platform === 'facebook') link = `https://www.facebook.com/sharer/sharer.php?display=popup&sdk=joey&u=${url}`;
        if (link) { window.open(link, '_blank'); setIsShareModalOpen(false); }
    };

    const handleAuthAction = () => { setIsShareModalOpen(false); setIsLoginModalOpen(true); };
    const handleOpenPrivacy = () => { setIsLoginModalOpen(false); setActivePage('privacy'); };
    const handleOpenTerms = () => { setIsLoginModalOpen(false); setActivePage('terms'); };
    const handleBackToFeed = () => { setActivePage('feed'); };
    const handleGoHome = () => setActivePage('feed');
    const handleGoExplore = () => setActivePage('explore');
    const handleGoSubscriptions = () => setActivePage('subscriptions');

    const handleScroll = (e) => {
        const container = e.target;
        const index = Math.round(container.scrollTop / container.clientHeight);
        if (videos[index] && videos[index].id !== activeVideoId) {
            setActiveVideoId(videos[index].id);
        }
        const { scrollTop, scrollHeight, clientHeight } = container;
        if (scrollHeight - scrollTop <= clientHeight * 2.5) {
            if (hasMore && !isLoading && !isFetchingMore) {
                setPage(prev => prev + 1);
            }
        }
    };

    const scrollToNext = () => {
        if (feedRef.current) {
            const container = feedRef.current;
            container.scrollTo({ top: container.scrollTop + container.clientHeight, behavior: 'auto' });
        }
    };

    const scrollToPrev = () => {
        if (feedRef.current) {
            const container = feedRef.current;
            container.scrollTo({ top: container.scrollTop - container.clientHeight, behavior: 'auto' });
        }
    };

    // ГОРЯЧИЕ КЛАВИШИ (В ТОМ ЧИСЛЕ "M" ДЛЯ ЗВУКА)
    const { toggleMute } = useAudio();
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (activePage !== 'feed') return;
            if (e.key === 'ArrowDown') { e.preventDefault(); scrollToNext(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); scrollToPrev(); }
            else if (e.key.toLowerCase() === 'm') { toggleMute(); }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeVideoId, videos, activePage, toggleMute]);

    const activeIndex = videos.findIndex(v => v.id === activeVideoId);
    if (isLoading && page === 1) return <AppSkeleton />;

    return (
        <div className="app-container">
            {showToast && <Toast message="Скопировано" />}
            {activePage === 'privacy' && <PrivacyPage onBack={handleBackToFeed} />}
            {activePage === 'terms' && <TermsPage onBack={handleBackToFeed} />}
            <SearchDrawer isOpen={isSearchOpen} onClose={closeSearch} history={searchHistory} onSearchSave={handleSearchSave} />

            {isLoginModalOpen && (
                <LoginModal onClose={closeLoginModal} onPrivacyClick={handleOpenPrivacy} onTermsClick={handleOpenTerms} />
            )}
            {isShareModalOpen && (
                <ShareModal onClose={closeShareModal} onLogin={handleAuthAction} onCopy={handleCopyLink} onShareSocial={handleShareSocial} onEmbed={openEmbedModal} />
            )}
            {isEmbedModalOpen && videos[activeIndex] && (
                <EmbedModal onClose={closeEmbedModal} videoUrl={`https://www.tiktok.com/@${videos[activeIndex].author.username}/video/${videos[activeIndex].id}`} videoId={videos[activeIndex].id} username={videos[activeIndex].author.username} />
            )}

            <nav className="sidebar" onClick={(e) => e.stopPropagation()}>
                <div className="logo-container" onClick={handleGoHome}><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQu7mi8b4GZWQWqEYsBV96dKa29BUSUiWE7-A&s" alt="TikTok" className="logo-full" /></div>
                <div className="search-bar" onClick={openSearch} style={{cursor: 'pointer'}}>
                    <Search size={18} color="#8a8b91" />
                    <span style={{marginLeft: 10, color: '#757575', fontSize: 16}}>Поиск</span>
                </div>
                <div className="nav-section">
                    <div className={`nav-item ${activePage === 'feed' ? 'active' : ''}`} onClick={handleGoHome}>
                        <Home size={26} strokeWidth={activePage === 'feed' ? 3 : 2} color={activePage === 'feed' ? '#fe2c55' : 'white'} />
                        <span style={{ color: activePage === 'feed' ? '#fe2c55' : 'white' }}>Рекомендации</span>
                    </div>
                    <div className={`nav-item ${activePage === 'explore' ? 'active' : ''}`} onClick={handleGoExplore}>
                        <Compass size={26} strokeWidth={activePage === 'explore' ? 3 : 2} color={activePage === 'explore' ? '#fe2c55' : 'white'} />
                        <span style={{ color: activePage === 'explore' ? '#fe2c55' : 'white' }}>Смотреть</span>
                    </div>
                    <div className={`nav-item ${activePage === 'subscriptions' ? 'active' : ''}`} onClick={handleGoSubscriptions}>
                        <Users size={26} strokeWidth={activePage === 'subscriptions' ? 3 : 2} color={activePage === 'subscriptions' ? '#fe2c55' : 'white'} />
                        <span style={{ color: activePage === 'subscriptions' ? '#fe2c55' : 'white' }}>Подписки</span>
                    </div>
                    <div className="nav-item" onClick={openLoginModal}><Tv size={26} strokeWidth={2} /><span>Трансляция</span></div>
                    <div className="nav-item" onClick={openLoginModal}><PlusSquare size={26} strokeWidth={2} /><span>Загрузить</span></div>
                    <div className="nav-item" onClick={openLoginModal}><User size={26} strokeWidth={2} /><span>Профиль</span></div>
                    <div className="nav-item" onClick={openLoginModal}><MoreHorizontal size={26} strokeWidth={2} /><span>Еще</span></div>
                </div>
                <div className="login-container"><button className="btn-big-login" onClick={openLoginModal}>Войти</button></div>
                <div className="footer-links">
                    <div>Компания · <span onClick={handleOpenTerms} style={{cursor: 'pointer'}}>Программа</span></div>
                    <div onClick={handleOpenPrivacy} style={{ cursor: 'pointer' }}>Условия и политики</div>
                    <div style={{ marginTop: 10 }}>© 2025 TikTok</div>
                </div>
            </nav>

            {activePage === 'feed' && (
                <main ref={feedRef} className="feed-container" onScroll={handleScroll}>
                    <div className={`top-nav-buttons ${isCommentsOpen ? 'hidden' : ''}`}>
                        <button className="top-btn-secondary" onClick={openLoginModal}><Plus size={20} /><span>Приобрести...</span></button>
                        <button className="top-btn-secondary" onClick={openLoginModal}><Smartphone size={20} /><span>Скачать п...</span></button>
                        <div className="top-separator"></div>
                        <button className="top-btn-primary" onClick={openLoginModal}>Войти</button>
                    </div>

                    <div className={`navigation-buttons ${isCommentsOpen ? 'shifted' : ''}`}>
                        <button className={`nav-btn-circle ${activeIndex === 0 ? 'disabled-top' : ''}`} onClick={scrollToPrev}><span className="arrow-custom up"></span></button>
                        <button className={`nav-btn-circle ${activeIndex === videos.length - 1 && !hasMore ? 'disabled-bottom' : ''}`} onClick={scrollToNext}><span className="arrow-custom down"></span></button>
                    </div>

                    {videos.map((video) => (
                        <VideoPlayer
                            key={video.id}
                            video={video}
                            isActive={activeVideoId === video.id}
                            isCommentsOpen={isCommentsOpen}
                            toggleComments={toggleComments}
                            closeComments={closeComments}
                            onLogin={openLoginModal}
                            onShare={openShareModal}
                        />
                    ))}
                    {isFetchingMore && <div style={{height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'gray'}}>Загрузка видео...</div>}
                </main>
            )}
            {activePage === 'explore' && <ExplorePage onLogin={openLoginModal} />}
            {activePage === 'subscriptions' && <SubscriptionsPage onLogin={openLoginModal} />}
        </div>
    );
}

// ЭКСПОРТ С ПРОВАЙДЕРОМ
export default function App() {
    return (
        <AudioProvider>
            <AppContent />
        </AudioProvider>
    );
}