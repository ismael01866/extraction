import React from 'react';

import { Scene } from '.';

export const Example = () => {
  return (
    <Scene>
      <Scene.Effect effect={[{ type: 'repel', strength: 1.2 }]}>
        <article>
          <h1>Hello</h1>
          <p>World</p>
        </article>
      </Scene.Effect>

      <Scene.Effect effect={[{ type: 'repel', strength: 1.2 }]}>
        <p>World</p>
      </Scene.Effect>

      <div>
        <Scene.Effect effect={[{ type: 'repel', strength: 1.2 }]}>
          <p>Hello</p>
        </Scene.Effect>

        <Scene.Effect effect={[{ type: 'repel', strength: 1.2 }]}>
          <p>World</p>
        </Scene.Effect>
      </div>
    </Scene>
  );
};
