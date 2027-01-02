import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { FiMonitor, FiSmartphone } from 'react-icons/fi';

import { IconButton } from '../ui/icon-button';
import { Tooltip } from '../ui/tooltip';

/**
 * 手机模式（轻赛博 / 清日常内置引擎版同款画风）。
 *
 * 开关状态持久化在 localStorage，同时镜像到 <html data-phone-mode="1">，
 * 样式全部在 src/styles/phone-mode.css 里以 html[data-phone-mode="1"] 作用域生效，
 * 关闭后不残留任何样式，原主题完全不受影响。
 */
export const PHONE_MODE_KEY = 'autopcr_phone_mode';

/** 手机模式画布宽度：移动端浏览器按此宽度排版后整体等比缩放到屏幕，桌面端则是居中的窄列。
 *  540 而不是 620：同样的布局下卡片/文字在手机上放大约 15%，一屏完整显示的模块卡从 11 行降到 9 行。 */
export const PHONE_VIEWPORT_WIDTH = 540;
const VIEWPORT_DEFAULT = 'width=device-width, initial-scale=1.0';
const VIEWPORT_PHONE = `width=${PHONE_VIEWPORT_WIDTH}`;

/** 同步 <meta name="viewport">：手机模式开启时把布局视口固定为画布宽度（桌面浏览器会忽略该标签） */
export function applyPhoneViewport(on: boolean): void {
    if (typeof document === 'undefined') return;
    const meta = document.getElementById('app-viewport');
    if (!meta) return;
    const next = on ? VIEWPORT_PHONE : VIEWPORT_DEFAULT;
    if (meta.getAttribute('content') !== next) {
        meta.setAttribute('content', next);
    }
}

function readStoredPhoneMode(): boolean {
    try {
        return localStorage.getItem(PHONE_MODE_KEY) === '1';
    } catch {
        return false;
    }
}

function writeStoredPhoneMode(value: boolean): void {
    try {
        localStorage.setItem(PHONE_MODE_KEY, value ? '1' : '0');
    } catch {
        // 本地存储不可用：仅本次会话生效
    }
}

interface PhoneModeContextValue {
    phoneMode: boolean;
    setPhoneMode: (value: boolean) => void;
    togglePhoneMode: () => void;
}

const PhoneModeContext = createContext<PhoneModeContextValue>({
    phoneMode: false,
    setPhoneMode: () => undefined,
    togglePhoneMode: () => undefined,
});

export function PhoneModeProvider({ children }: { children: ReactNode }) {
    // 首帧与 index.html 的预置脚本同源：先认 html 上的属性，避免刷新时闪一下原主题
    const [phoneMode, setPhoneModeState] = useState<boolean>(() => {
        if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-phone-mode') === '1') {
            return true;
        }
        return readStoredPhoneMode();
    });

    useEffect(() => {
        const root = document.documentElement;
        if (phoneMode) root.setAttribute('data-phone-mode', '1');
        else root.removeAttribute('data-phone-mode');
        applyPhoneViewport(phoneMode);
    }, [phoneMode]);

    const setPhoneMode = useCallback((value: boolean) => {
        writeStoredPhoneMode(value);
        setPhoneModeState(value);
    }, []);

    const togglePhoneMode = useCallback(() => {
        setPhoneModeState((prev) => {
            const next = !prev;
            writeStoredPhoneMode(next);
            return next;
        });
    }, []);

    const value = useMemo(
        () => ({ phoneMode, setPhoneMode, togglePhoneMode }),
        [phoneMode, setPhoneMode, togglePhoneMode],
    );

    return <PhoneModeContext.Provider value={value}>{children}</PhoneModeContext.Provider>;
}

export function usePhoneMode(): PhoneModeContextValue {
    return useContext(PhoneModeContext);
}

/** 顶栏 / 登录页的手机模式切换按钮 */
export function PhoneModeToggle({ size = 'md' }: { size?: 'xs' | 'sm' | 'md' | 'lg' }) {
    const { phoneMode, togglePhoneMode } = usePhoneMode();
    return (
        <Tooltip content={phoneMode ? '退出手机模式' : '手机模式'} openDelay={0} closeDelay={0}>
            <IconButton
                aria-label="Toggle phone mode"
                aria-pressed={phoneMode}
                title={phoneMode ? '退出手机模式' : '手机模式（清日常 App 同款画风）'}
                onClick={togglePhoneMode}
                size={size}
                px={0}
                variant={phoneMode ? 'surface' : 'ghost'}
                colorPalette={phoneMode ? 'blue' : 'brand'}
            >
                {phoneMode ? <FiSmartphone /> : <FiMonitor />}
            </IconButton>
        </Tooltip>
    );
}

function pseudoRandom(seed: number): number {
    const value = Math.sin(seed * 12.9898) * 43758.5453;
    return value - Math.floor(value);
}

/** 64 颗低亮度星点（固定种子，每次一致），只在夜间主题显示 */
const STAR_FIELD = Array.from({ length: 64 }, (_, index) => {
    const fx = pseudoRandom(index * 2 + 1) * 100;
    const fy = pseudoRandom(index * 2 + 2) * 100;
    const brightness = pseudoRandom(index * 7 + 11);
    const isGlint = index % 13 === 0;
    const size = isGlint ? 1.2 : 0.6 + brightness * 0.6;
    const alpha = isGlint ? 0.28 : 0.06 + brightness * 0.16;
    const rgb = index % 5 === 0 ? '92, 240, 255' : index % 5 === 1 ? '183, 165, 255' : '255, 255, 255';
    return `radial-gradient(circle at ${fx.toFixed(2)}% ${fy.toFixed(2)}%, rgba(${rgb}, ${alpha.toFixed(3)}) 0, rgba(${rgb}, ${alpha.toFixed(3)}) ${size.toFixed(2)}px, transparent ${(size + 0.6).toFixed(2)}px)`;
}).join(', ');

/**
 * 轻赛博背景：浅色=冰白渐变 + 全息网格 + 青/紫双光晕；夜间=深空渐变 + 星点 + 三色极光 + 电路网格 + 暗角。
 * 固定铺满视口、垫在最底层；标准模式下由 CSS 整体隐藏。
 */
export function PhoneBackdrop() {
    return (
        <div className="cyber-backdrop" aria-hidden="true">
            <div className="cyber-backdrop__base" />
            <div className="cyber-backdrop__grid" />
            <div className="cyber-backdrop__stars" style={{ backgroundImage: STAR_FIELD }} />
            <div className="cyber-backdrop__aurora cyber-backdrop__aurora--cyan" />
            <div className="cyber-backdrop__aurora cyber-backdrop__aurora--magenta" />
            <div className="cyber-backdrop__aurora cyber-backdrop__aurora--violet" />
            <div className="cyber-backdrop__vignette" />
        </div>
    );
}
