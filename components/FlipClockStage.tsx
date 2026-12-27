'use client';

import { Component, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import WhenVisible from './WhenVisible';

type Still = { src: string; alt: string };

// Without WebGL the canvas fails quietly, so check first and let the boundary catch it.
async function loadViewer() {
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('No WebGL');
  return import('./FlipClockViewer');
}

const Viewer = dynamic(loadViewer, {
  ssr: false,
  loading: () => <div className="aiViewer aiViewerEmpty">Loading the 3D clock…</div>,
});

/** Shows the still picture instead if the browser can't draw 3D. */
class StillOnError extends Component<{ still: Still; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <img src={this.props.still.src} alt={this.props.still.alt} width={1260} height={990} />;
  }
}

export default function FlipClockStage({ still }: { still: Still }) {
  return (
    <StillOnError still={still}>
      <WhenVisible className="aiViewer">
        <Viewer />
      </WhenVisible>
      <noscript>
        <img src={still.src} alt={still.alt} width={1260} height={990} />
      </noscript>
    </StillOnError>
  );
}
