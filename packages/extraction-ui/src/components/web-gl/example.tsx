import React from 'react';

import { Image } from '../image';
import { WebGl } from './index';

export const Example = () => (
  <WebGl>
    <WebGl.Effect effect={[{ type: 'liquid', radius: 100, strength: 18 }]}>
      <div>
        <Image src="/images/assets/espresso.webp" alt="Espresso on a table" />
        <h2 className="text-4xl">Cursor liquid effect</h2>
      </div>
    </WebGl.Effect>
  </WebGl>
);
