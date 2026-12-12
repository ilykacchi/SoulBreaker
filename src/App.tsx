import { useState } from 'react';
import { ArenaScreen } from './components/ArenaScreen';
import { LoreScreen } from './components/LoreScreen';
import { MainHubScreen } from './components/MainHubScreen';
import { TitleScreen } from './components/TitleScreen';
import { HubStore, loadHubStore } from './game/hubState';

type AppScreen = 'title' | 'lore' | 'hub' | 'arena';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('title');
  const [hubStore, setHubStore] = useState<HubStore>(() => loadHubStore());
  const [bossRush, setBossRush] = useState(false);

  if (screen === 'title') {
    return <TitleScreen onStart={() => setScreen('lore')} />;
  }

  if (screen === 'lore') {
    return (
      <LoreScreen
        onComplete={() => setScreen('hub')}
        onBack={() => setScreen('title')}
      />
    );
  }

  if (screen === 'hub') {
    return (
      <MainHubScreen
        onPlaySingleplayer={(latestStore, isBossRush) => {
          setHubStore(latestStore);
          setBossRush(Boolean(isBossRush));
          setScreen('arena');
        }}
        onBackToTitle={() => setScreen('title')}
      />
    );
  }

  return (
    <ArenaScreen
      hubStore={hubStore}
      bossRush={bossRush}
      onExitToHub={() => {
        setHubStore(loadHubStore());
        setScreen('hub');
      }}
      onExitToTitle={() => setScreen('title')}
    />
  );
}
