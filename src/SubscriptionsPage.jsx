import React, { useState, useEffect, useRef } from 'react';
import { Smartphone, RefreshCw } from 'lucide-react';

// Компонент скелетона для карточки подписки
const SubCardSkeleton = () => (
    <div className="sub-card">
        <div className="sub-poster skeleton-pulse" style={{ background: '#1a1a1a' }}></div>
        <div className="sub-card-overlay">
            <div className="sub-avatar-large skeleton-pulse" style={{ background: '#252525', border: 'none' }}></div>
            <div className="sub-info" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div className="skeleton-pulse" style={{ width: '60%', height: '18px', borderRadius: '4px' }}></div>
                <div className="skeleton-pulse" style={{ width: '40%', height: '14px', borderRadius: '4px' }}></div>
            </div>
            <div className="skeleton-pulse" style={{ width: '100%', height: '40px', borderRadius: '4px', marginTop: '16px' }}></div>
        </div>
    </div>
);

const SubscriptionsPage = ({ onLogin }) => {
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    // Имитация загрузки данных с задержкой для демонстрации скелетонов
    const fetchSubscriptions = (pageNumber) => {
        setIsLoading(true);
        setTimeout(() => {
            const newItems = Array.from({ length: 6 }).map((_, i) => ({
                id: `sub-${pageNumber}-${i}-${Date.now()}`,
                name: `User Name ${pageNumber}-${i}`,
                username: `username_${pageNumber}${i}`,
                avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${Math.random()}`,
                poster: `https://picsum.photos/400/600?random=${Math.random()}`,
                isVerified: Math.random() > 0.5
            }));

            setItems(prev => [...prev, ...newItems]);
            setIsLoading(false);
            if (pageNumber >= 5) setHasMore(false);
        }, 1200); // Увеличенная задержка для наглядности пульсации
    };

    useEffect(() => {
        fetchSubscriptions(page);
    }, [page]);

    const handleScroll = (e) => {
        const { scrollTop, scrollHeight, clientHeight } = e.target;
        if (scrollHeight - scrollTop <= clientHeight * 1.5) {
            if (!isLoading && hasMore) {
                setPage(prev => prev + 1);
            }
        }
    };

    return (
        <div className="subs-container" onScroll={handleScroll}>
            <div className="subs-header">
                <div className="subs-top-actions">
                    <button className="subs-action-btn" onClick={onLogin}>
                        <RefreshCw size={16} /> <span>Приобрес...</span>
                    </button>
                    <button className="subs-action-btn" onClick={onLogin}>
                        <Smartphone size={16} /> <span>Скачать п...</span>
                    </button>
                    <button className="subs-login-btn" onClick={onLogin}>Войти</button>
                </div>
            </div>

            <div className="subs-grid">
                {/* Рендер существующих элементов */}
                {items.map((item) => (
                    <div key={item.id} className="sub-card">
                        <img src={item.poster} alt="" className="sub-poster" />
                        <div className="sub-card-overlay">
                            <img src={item.avatar} alt="" className="sub-avatar-large" />
                            <div className="sub-info">
                                <div className="sub-name">
                                    {item.name}
                                    {item.isVerified && <span className="verified-badge">✓</span>}
                                </div>
                                <div className="sub-username">@{item.username}</div>
                            </div>
                            <button className="btn-subscribe" onClick={onLogin}>Подписаться</button>
                        </div>
                    </div>
                ))}

                {/* Рендер скелетонов при загрузке новых страниц или первой загрузке */}
                {isLoading && Array.from({ length: 6 }).map((_, i) => (
                    <SubCardSkeleton key={`skeleton-${i}`} />
                ))}
            </div>

            {!hasMore && items.length > 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#8a8b91' }}>
                    Вы посмотрели всех рекомендуемых авторов
                </div>
            )}
        </div>
    );
};

export default SubscriptionsPage;