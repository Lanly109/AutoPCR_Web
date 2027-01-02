import type { CSSProperties } from 'react';
import { useMemo, useState } from 'react';
import { Skeleton } from '@chakra-ui/react';
import { FiActivity, FiChevronDown } from 'react-icons/fi';

import type { iTableResult, ModuleResult, ModuleResultResponse } from '@interfaces/ModuleResult';
import { TableResultWrapper } from '../Account/TableResultWrapper';

/**
 * 手机模式下的结果展示（清日常内置引擎版同款卡片语汇）：
 *  - 日常报告：顶部摘要卡（状态计数）+ 每个模块一张可折叠卡片（默认折叠，点开看日志/配置/表格）
 *  - 单个功能结果：一张卡片，头部状态 + 配置/表格/结果分区
 */

/** 状态 → 色（与内置引擎版日常报告一致） */
export function cyberStatusColor(status: string): string {
    if (/致命|错误|失败|中止/.test(status)) return '#FF5A5A';
    if (/警告/.test(status)) return '#E8A33D';
    if (/成功|正常/.test(status)) return '#3DA35D';
    if (/跳过/.test(status)) return '#6B7280';
    return '#8A93A3';
}

function textOf(value: unknown): string {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
}

function hasTable(table: iTableResult | null | undefined): table is iTableResult {
    return !!table && Array.isArray(table.data) && table.data.length > 0;
}

const SUMMARY_ORDER = ['致命', '错误', '警告', '成功', '跳过', '中止'];

function buildSummary(resultData: ModuleResultResponse | null): Array<[string, number]> {
    if (!resultData) return [];
    const counts = new Map<string, number>();
    for (const key of resultData.order || []) {
        const m = resultData.result?.[key];
        if (!m) continue;
        const status = m.status || '未知';
        counts.set(status, (counts.get(status) || 0) + 1);
    }
    const shown: Array<[string, number]> = [];
    for (const s of SUMMARY_ORDER) {
        const n = counts.get(s);
        if (n) {
            shown.push([s, n]);
            counts.delete(s);
        }
    }
    counts.forEach((n, s) => {
        if (n > 0) shown.push([s, n]);
    });
    return shown;
}

function SummaryChip({ status, count }: { status: string; count: number }) {
    const color = cyberStatusColor(status);
    return (
        <span className="cyber-chip" style={{ color }}>
            <span className="cyber-status-dot" style={{ width: 7, height: 7 }} />
            {status} {count}
        </span>
    );
}

/** 日常报告（清日常结果）——摘要卡 + 可折叠模块卡片；跳过项默认过滤，避免几十张跳过卡把有效结果淹没 */
export function DailyReportCards({ resultData }: { resultData: ModuleResultResponse | null }) {
    const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
    const [showSkipped, setShowSkipped] = useState(false);
    const summary = useMemo(() => buildSummary(resultData), [resultData]);

    if (!resultData) {
        return (
            <div className="cyber-list">
                <LoadingCard />
            </div>
        );
    }

    const order = resultData.order || [];
    const entries = order
        .map((key) => ({ key, m: resultData.result?.[key] }))
        .filter((x): x is { key: string; m: ModuleResult } => !!x.m);
    const isSkipped = (m: ModuleResult) => /跳过/.test(m.status || '');
    const skippedCount = entries.filter((x) => isSkipped(x.m)).length;
    const visibleEntries = showSkipped ? entries : entries.filter((x) => !isSkipped(x.m));

    const toggle = (key: string) => {
        setExpanded((prev) => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    return (
        <div className="cyber-list">
            <div className="cyber-card">
                <div className="cyber-report-head__title">日常报告</div>
                <div className="cyber-report-head__sub">共 {order.length} 项</div>
                {summary.length > 0 && (
                    <div className="cyber-report-head__chips">
                        {summary.map(([status, count]) => (
                            <SummaryChip key={status} status={status} count={count} />
                        ))}
                    </div>
                )}
                {skippedCount > 0 && (
                    <button
                        type="button"
                        className="cyber-skip-toggle"
                        aria-expanded={showSkipped}
                        onClick={() => setShowSkipped((v) => !v)}
                    >
                        <span>
                            {showSkipped
                                ? `收起 ${skippedCount} 个跳过项`
                                : `已隐藏 ${skippedCount} 个跳过项 · 点此展开`}
                        </span>
                        <FiChevronDown
                            className={`cyber-chevron${showSkipped ? ' cyber-chevron--open' : ''}`}
                            size={14}
                        />
                    </button>
                )}
            </div>

            {visibleEntries.length === 0 && (
                <div className="cyber-card" style={{ textAlign: 'center' }}>
                    <span className="cyber-card__sub">
                        {entries.length === 0
                            ? '本次没有可显示的模块'
                            : `本次 ${entries.length} 项均为跳过，没有需要关注的模块`}
                    </span>
                </div>
            )}

            {visibleEntries.map(({ key, m }) => {
                const status = m.status || '未知';
                const color = cyberStatusColor(status);
                const open = expanded.has(key);
                const log = textOf(m.log);
                const cfg = textOf(m.config);
                const table = hasTable(m.table) ? m.table : null;
                const firstLine = log.split('\n').find((line) => line.trim().length > 0) ?? '';

                return (
                    <div key={key} className="cyber-card" style={{ padding: 0 }}>
                        <button
                            type="button"
                            className="cyber-module-head"
                            aria-expanded={open}
                            onClick={() => toggle(key)}
                        >
                            <span className="cyber-status-dot" style={{ color }} />
                            <span style={{ flex: 1, minWidth: 0 }}>
                                <span className="cyber-card__title" style={{ display: 'block' }}>
                                    {m.name || key}
                                </span>
                                {!open && firstLine && (
                                    <span className="cyber-log-preview" style={{ display: 'block' }}>
                                        {firstLine}
                                    </span>
                                )}
                            </span>
                            <span className="cyber-chip" style={{ color }}>
                                {status}
                            </span>
                            <FiChevronDown
                                className={`cyber-chevron${open ? ' cyber-chevron--open' : ''}`}
                                size={18}
                            />
                        </button>

                        {open && (
                            <div className="cyber-module-body">
                                {log && (
                                    <div>
                                        <div className="cyber-section-label">日志</div>
                                        <div className="cyber-mono">{log}</div>
                                    </div>
                                )}
                                {cfg && (
                                    <div>
                                        <div className="cyber-section-label">配置</div>
                                        <div className="cyber-mono">{cfg}</div>
                                    </div>
                                )}
                                {table && (
                                    <div>
                                        <div className="cyber-section-label">表格</div>
                                        <div className="cyber-inset">
                                            <TableResultWrapper {...table} />
                                        </div>
                                    </div>
                                )}
                                {!log && !cfg && !table && <div className="cyber-mono">（无详细内容）</div>}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

/** 单个功能结果——卡片显示：状态在头部，配置 / 表格 / 结果分区平铺 */
export function SingleResultCard({ resultData }: { resultData: ModuleResult | null }) {
    if (!resultData) {
        return (
            <div className="cyber-list">
                <LoadingCard />
            </div>
        );
    }

    const status = resultData.status || '未知';
    const color = cyberStatusColor(status);
    const log = textOf(resultData.log);
    const cfg = textOf(resultData.config);
    const table = hasTable(resultData.table) ? resultData.table : null;
    const iconStyle = { '--cyber-card-accent': color } as CSSProperties;

    return (
        <div className="cyber-list">
            <div className="cyber-card">
                <div className="cyber-card__head">
                    <span className="cyber-icon-badge cyber-icon-badge--lg" style={iconStyle}>
                        <FiActivity />
                    </span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                        <span className="cyber-card__title" style={{ display: 'block' }}>
                            {resultData.name || '执行结果'}
                        </span>
                    </span>
                    <span className="cyber-chip" style={{ color }}>
                        {status}
                    </span>
                </div>

                <div className="cyber-divider" />

                <div className="cyber-stack">
                    {cfg && (
                        <div>
                            <div className="cyber-section-label">配置</div>
                            <div className="cyber-mono cyber-inset">{cfg}</div>
                        </div>
                    )}
                    {table && (
                        <div>
                            <div className="cyber-section-label">表格</div>
                            <div className="cyber-inset">
                                <TableResultWrapper {...table} />
                            </div>
                        </div>
                    )}
                    {log && (
                        <div>
                            <div className="cyber-section-label">结果</div>
                            <div className="cyber-mono cyber-inset">{log}</div>
                        </div>
                    )}
                    {!cfg && !table && !log && <div className="cyber-mono">（无详细内容）</div>}
                </div>
            </div>
        </div>
    );
}

function LoadingCard() {
    return (
        <div className="cyber-card">
            <div className="cyber-card__head">
                <Skeleton boxSize="38px" borderRadius="12px" />
                <Skeleton height="18px" width="45%" />
            </div>
            <div className="cyber-divider" />
            <Skeleton height="14px" width="92%" mb={2} />
            <Skeleton height="14px" width="80%" mb={2} />
            <Skeleton height="54px" width="100%" />
        </div>
    );
}
