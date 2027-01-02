import type { CSSProperties } from 'react';
import { Accordion, Box, Image, Tabs } from '@chakra-ui/react'
import { FiAlertCircle, FiCheckCircle, FiXCircle } from 'react-icons/fi'

import { ResultInfo as ResultInfoInterface } from '@interfaces/UserInfo'
import { ResultTable } from './ResultTable'
import { usePhoneMode } from '../phone/PhoneMode'
import { cyberStatusColor } from '../phone/CyberResultCards'

export interface ResultInfoProps {
    resultInfo: ResultInfoInterface[]
}

function ResultDetail({ url }: { url: string }) {
    return (
        <Tabs.Root lazyMount variant='subtle' defaultValue="text" className="cyber-tabs">
            <Tabs.List>
                <Tabs.Trigger value="text">文本</Tabs.Trigger>
                <Tabs.Trigger value="image">图片</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="text">
                <ResultTable url={url + "?text=true"} />
            </Tabs.Content>
            <Tabs.Content value="image">
                <Image
                    src={url}
                    width="100%"
                    height="100%"
                />
            </Tabs.Content>
        </Tabs.Root>
    )
}

function PhoneResultInfo({ resultInfo }: ResultInfoProps) {
    return (
        <Accordion.Root collapsible lazyMount className="cyber-list">
            {resultInfo.map((info, index) => {
                const color = cyberStatusColor(info.status);
                return (
                    <Accordion.Item
                        key={index}
                        value={String(index)}
                        className="cyber-card cyber-result-entry"
                        style={{ '--cyber-card-accent': color } as CSSProperties}
                    >
                        <Accordion.ItemTrigger>
                            <span className="cyber-status-dot" style={{ color }} />
                            <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                <span style={{ display: 'block', fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>
                                    {info.time}
                                </span>
                                <span
                                    style={{
                                        display: 'block',
                                        fontSize: 11,
                                        lineHeight: 1.45,
                                        marginTop: 2,
                                        color: 'var(--cyber-text-muted)',
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {info.alias}
                                    {info.msg ? ` · ${info.msg}` : ''}
                                </span>
                            </span>
                            <span className="cyber-chip" style={{ color }}>
                                {info.status}
                            </span>
                            <Accordion.ItemIndicator />
                        </Accordion.ItemTrigger>
                        <Accordion.ItemContent>
                            <ResultDetail url={info.url} />
                        </Accordion.ItemContent>
                    </Accordion.Item>
                );
            })}
        </Accordion.Root>
    );
}

export function ResultInfo({ resultInfo }: ResultInfoProps) {
    const { phoneMode } = usePhoneMode();
    if (phoneMode) {
        return <PhoneResultInfo resultInfo={resultInfo} />;
    }
    return (
        <Accordion.Root collapsible lazyMount>
            {
                resultInfo.map((info, index) => (
                    <Accordion.Item key={index} value={String(index)}>
                        <Accordion.ItemTrigger>
                            {info.status == "成功" || info.status == '跳过' ? <FiCheckCircle /> : info.status == "警告" || info.status == '中止' ? <FiAlertCircle /> : <FiXCircle />}
                            <Box as='span' flex='1' textAlign='left'>
                                {info.time} {info.alias}
                            </Box>
                            <Accordion.ItemIndicator />
                        </Accordion.ItemTrigger>
                        <Accordion.ItemContent pb={4}>
                            <ResultDetail url={info.url} />
                        </Accordion.ItemContent>
                    </Accordion.Item>
                ))
            }
        </Accordion.Root>
    )
}
