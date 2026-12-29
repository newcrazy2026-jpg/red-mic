import React, { useLayoutEffect, useRef, useState } from 'react';
import { computeAutoFitFontSize } from '../utils/autoFit';

interface AutoFitTextProps {
    children: React.ReactNode;
    className?: string;
    minFontSize?: number;
    maxFontSize?: number;
    as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
    align?: 'left' | 'center' | 'right';
}

const AutoFitText: React.FC<AutoFitTextProps> = ({
    children,
    className = '',
    minFontSize = 10,
    maxFontSize,
    as = 'span',
    align,
}) => {
    const containerRef = useRef<HTMLElement>(null);
    const textRef = useRef<HTMLSpanElement>(null);
    const baseSizeRef = useRef<number | null>(null);
    const [fontSize, setFontSize] = useState<number | null>(null);
    const [shouldWrap, setShouldWrap] = useState(false);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const textEl = textRef.current;
        if (!container || !textEl) return;

        let rafId = 0;

        const measure = () => {
            const containerWidth = container.clientWidth;
            if (containerWidth <= 0) return;

            // Temporarily reset inline font-size, wrapping, and maxWidth to measure natural single-line width
            const prevInline = textEl.style.fontSize;
            const prevWhiteSpace = textEl.style.whiteSpace;
            const prevMaxWidth = textEl.style.maxWidth;
            textEl.style.fontSize = '';
            textEl.style.whiteSpace = 'nowrap';
            textEl.style.maxWidth = 'none';

            const computed = parseFloat(window.getComputedStyle(textEl).fontSize);
            const naturalMax = maxFontSize ?? (Number.isFinite(computed) ? computed : 16);
            baseSizeRef.current = naturalMax;

            if (maxFontSize) {
                textEl.style.fontSize = `${naturalMax}px`;
            }

            const naturalWidth = textEl.scrollWidth;
            let nextSize = computeAutoFitFontSize(
                containerWidth,
                naturalWidth,
                naturalMax,
                minFontSize
            );

            // Refine once if still slightly wider due to subpixel/kerning rounding
            let finalWidth = naturalWidth;
            if (nextSize < naturalMax) {
                textEl.style.fontSize = `${nextSize}px`;
                finalWidth = textEl.scrollWidth;
                if (finalWidth > containerWidth && nextSize > minFontSize) {
                    nextSize = computeAutoFitFontSize(
                        containerWidth,
                        finalWidth,
                        nextSize,
                        minFontSize
                    );
                    textEl.style.fontSize = `${nextSize}px`;
                    finalWidth = textEl.scrollWidth;
                }
            }

            textEl.style.fontSize = prevInline;
            textEl.style.whiteSpace = prevWhiteSpace;
            textEl.style.maxWidth = prevMaxWidth;
            setFontSize(nextSize < naturalMax ? nextSize : null);
            setShouldWrap(finalWidth > containerWidth + 1);
        };

        measure();

        const observer = new ResizeObserver(() => {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(measure);
        });
        observer.observe(container);

        return () => {
            cancelAnimationFrame(rafId);
            observer.disconnect();
        };
    }, [children, minFontSize, maxFontSize]);

    const Component = as;
    const alignClass =
        align === 'center'
            ? 'text-center'
            : align === 'right'
            ? 'text-right'
            : align === 'left'
            ? 'text-left'
            : '';

    const hasCustomWidth = /\bw-(auto|fit|max|min|\[)/.test(className);

    return (
        <Component
            ref={containerRef as any}
            className={`block ${hasCustomWidth ? '' : 'w-full'} min-w-0 overflow-hidden ${alignClass} ${className}`}
        >
            <span
                ref={textRef}
                className={`inline-block max-w-full leading-tight ${
                    shouldWrap ? 'whitespace-normal break-words' : 'whitespace-nowrap'
                }`}
                style={
                    fontSize !== null
                        ? { fontSize: `${fontSize}px` }
                        : maxFontSize !== undefined
                        ? { fontSize: `${maxFontSize}px` }
                        : undefined
                }
            >
                {children}
            </span>
        </Component>
    );
};

export default AutoFitText;
