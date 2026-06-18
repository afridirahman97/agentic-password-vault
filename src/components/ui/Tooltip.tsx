import { useState, useRef, useEffect, ReactNode } from 'react';
import React from 'react';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
}

const positionStyles = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const arrowStyles = {
  top: 'top-full left-1/2 -translate-x-1/2 border-t-[var(--color-text)] border-transparent border-4',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-[var(--color-text)] border-transparent border-4',
  left: 'left-full top-1/2 -translate-y-1/2 border-l-[var(--color-text)] border-transparent border-4',
  right: 'right-full top-1/2 -translate-y-1/2 border-r-[var(--color-text)] border-transparent border-4',
};

export function Tooltip({ content, children, position = 'top', delay = 200 }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const childRef = useRef<HTMLElement>(null);

  const show = () => {
    timeoutRef.current = setTimeout(() => setIsVisible(true), delay);
  };

  const hide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const wrappedChildren = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement, {
        ref: childRef,
        onMouseEnter: show,
        onMouseLeave: hide,
        onFocus: show,
        onBlur: hide,
      })
    : (
      <span
        ref={childRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
      </span>
    );

  return (
    <>
      {wrappedChildren}
      {isVisible && (
        <div
          className={`fixed z-50 px-2 py-1 text-xs font-medium text-[var(--color-surface)] bg-[var(--color-text)] rounded shadow-lg whitespace-nowrap animate-in ${positionStyles[position]}`}
          style={{ pointerEvents: 'none' }}
          role="tooltip"
        >
          {content}
          <div className={`absolute w-0 h-0 ${arrowStyles[position]}`} />
        </div>
      )}
    </>
  );
}