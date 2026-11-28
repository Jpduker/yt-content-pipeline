// IFVERSE world registry for auto-staged Shorts. 'city' = the downtown kit at sunset with the bus-stop overlook in the gap
// (places: 'overlook' x -4..4 by the rail and bench; 'street' = the sidewalk in front of the HATS / NEWS shops x 5..14; 'road').
import React, {useMemo} from 'react';
import {Town} from '../downtown/town';
import {townSolids} from '../downtown/townData';
import {Car} from '../downtown/street';
import {M, Bus, Pigeon, Overlook, Cup, Ball, Phone, Letter, Gift, Flower, Bell, Note, ModernCar, Sweet, OVERLOOK_SOLIDS} from './props';
import type {AutoStage} from './auto';
type Box = [number, number, number, number, number, number, string];
export const worldSolids = (_w: string): Box[] => [...townSolids().filter((b) => !b[6].startsWith('far car')), ...OVERLOOK_SOLIDS];   // the kit's 1930s far cars are not drawn in IFVERSE
export const WorldSet: React.FC<{world: string; st: AutoStage; tod: any}> = ({st, tod}) => {
  const m = useMemo(M, []);
  return (<>
    <Town tod={tod} /><Overlook m={m} />
    {st.props.map((pr, i) => {
      const p = pr.p;
      switch (pr.kind) {
        case 'bus': return <Bus key={i} x={p[0]} z={p[2]} m={m} spin={p[0] / 0.5} />;
        case 'car': return <ModernCar key={i} p={p} />;
        case 'pigeon': return <Pigeon key={i} p={p} flap={pr.t * 27} m={m} />;
        case 'cup': return <Cup key={i} p={p} m={m} />;
        case 'ball': return <Ball key={i} p={p} m={m} />;
        case 'phone': return <Phone key={i} p={p} />;
        case 'letter': return <Letter key={i} p={p} />;
        case 'gift': return <Gift key={i} p={p} />;
        case 'flower': return <Flower key={i} p={p} />;
        case 'sweet': return <Sweet key={i} p={p} />;
        case 'note': return <Note key={i} p={p} t={pr.t} />;
        case 'bell': return <Bell key={i} p={p} t={pr.t} />;
        default: return null;
      }
    })}
  </>);
};
