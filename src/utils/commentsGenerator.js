// src/utils/commentsGenerator.js

/* === БАЗА ДЛЯ ГЕНЕРАЦИИ НИКНЕЙМОВ === */
const prefixes = ["super", "mega", "just", "its", "real", "fake", "only", "the", "mr", "ms", "i_am", "not", "fan", "best"];
const names = ["alex", "ivan", "max", "dima", "kate", "alina", "nastya", "olya", "viktor", "sergey", "user", "player", "gamer", "ninja", "shadow", "ghost", "sigma", "tiktoker", "anon", "kris", "eva", "milana", "kira", "artem", "nikita", "egor", "danya", "misha"];
const suffixes = ["pro", "god", "top", "vip", "official", "yt", "tt", "pubg", "roblox", "minecraft", "fan", "love", "life", "style", "hub", "zone", "world", "ru", "kz", "ua"];
const separators = ["_", ".", "", "", "_", "."];

const generateUsername = () => {
    const type = Math.random();
    const name = names[Math.floor(Math.random() * names.length)];
    const separator = separators[Math.floor(Math.random() * separators.length)];
    const number = Math.floor(Math.random() * 10000);

    if (type < 0.3) return `${name}${separator}${number}`;
    else if (type < 0.6) {
        const pref = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suff = suffixes[Math.floor(Math.random() * suffixes.length)];
        return `${pref}${separator}${name}${separator}${suff}`;
    } else if (type < 0.8) return `user${Math.floor(Math.random() * 99999999)}`;
    else {
        const suff = suffixes[Math.floor(Math.random() * suffixes.length)];
        return `${name}${separator}${suff}`;
    }
};

/* === БАЗА КОММЕНТАРИЕВ === */
const commentsBase = [
    "Жиза", "Согл", "База", "Имба", "Кринж", "Треш", "Вау", "Ахахах", "Лооол", "Пон", "Ок", "Не пон", "Туда его", "Гений", "Легенда", "Краш", "Мило", "Угар", "Жесть", "Шок",
    "Что за трек?", "Название песни?", "Где купил?", "Сколько стоит?", "Как называется фильм?", "Это где?", "Какой город?", "Какой айфон?", "Откуда деньги?", "А если бы он упал?",
    "Я плачу 😭", "Умер от смеха 😂", "Ахахахаха не могу 🤣🤣🤣", "😍😍😍", "🔥🔥🔥", "Как перестать это смотреть?", "Смотрю уже 10й раз", "Это шедевр", "Я в шоке с концовки",
    "Не верю", "Постанова", "Монтаж", "Фейк", "Отписка", "Дизлайк", "Раньше было лучше", "Скатился", "Удали тикток", "Не смешно", "Баян", "Украл видео",
    "Красава", "Молодец", "Топ контент", "Продолжай в том же духе", "Подписка однозначно", "У тебя талант", "Очень круто получилось", "Научи так же", "Респект",
    "В рек", "Хочу в рек", "Залетит?", "Кто из 2025?", "Кто читает комменты?", "Первый!", "Взаимная подписка", "Чекните профиль", "Го взаимку", "Рано",
    "Чисто я утром", "Мой кот так же делает", "Я думал это мне одному показалось", "У меня такой же телефон", "Живу в соседнем доме", "Видел это в инсте", "Зачем я это посмотрел в 3 ночи?", "Бригаду!"
];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomItem = (arr) => arr[randomInt(0, arr.length - 1)];

const generateLikes = () => {
    const r = Math.random();
    if (r > 0.95) return (Math.random() * 10).toFixed(1) + 'M';
    if (r > 0.8) return (Math.random() * 300).toFixed(1) + 'K';
    return randomInt(0, 1500);
};

const generateDate = () => {
    const r = Math.random();
    if (r > 0.8) return `${randomInt(2, 6)} дн. назад`;
    if (r > 0.5) return `${randomInt(1, 23)} ч. назад`;
    if (r > 0.2) return `${randomInt(2, 59)} мин. назад`;
    return "Только что";
};

// Функция для получения аватарки. Используем ник как seed для стабильности.
const getAvatar = (seed) => `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}`;

const generateReplies = (count) => {
    if (count <= 0) return [];
    return Array.from({ length: count }).map(() => {
        const user = generateUsername();
        return {
            id: `reply-${Math.random().toString(36).substr(2, 9)}`,
            user: user,
            text: randomItem(commentsBase),
            date: generateDate(),
            avatar: getAvatar(user), // Аватар зависит от имени
            likes: generateLikes()
        };
    });
};

export const generateComments = (count = 300) => {
    return Array.from({ length: count }).map((_, i) => {
        const repliesCount = Math.random() > 0.85 ? randomInt(3, 20) : randomInt(0, 1);
        const user = generateUsername();
        return {
            id: i + 1,
            user: user,
            text: randomItem(commentsBase),
            date: generateDate(),
            avatar: getAvatar(user),
            likes: generateLikes(),
            repliesList: generateReplies(repliesCount)
        };
    });
};