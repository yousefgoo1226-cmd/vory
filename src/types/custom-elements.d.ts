import type React from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'runway-section': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        'data-feel'?: string;
        'data-blur'?: string;
        'data-mblur'?: string;
        'data-style'?: string;
        'data-mstyle'?: string;
        'data-fit'?: string;
        'data-height-mode'?: string;
        'data-height-vh'?: string;
        'data-mheight-mode'?: string;
        'data-mheight-vh'?: string;
        'data-reflect'?: string;
        'data-autoplay'?: string;
        'data-speed'?: string;
        'data-after-add'?: string;
        'data-msg-choose'?: string;
        'data-msg-error'?: string;
        'data-msg-soldout'?: string;
      };
    }
  }
}
