// IFVERSE world registry for auto-staged Shorts. 'city' = the downtown kit at sunset with the bus-stop overlook in the gap
// (places: 'overlook' x -4..4 by the rail and bench; 'street' = the sidewalk in front of the HATS / NEWS shops x 5..14; 'road').
import React, {useMemo} from 'react';
import {Town} from '../downtown/town';
import {townSolids} from '../downtown/townData';
import {Car} from '../downtown/street';
import {M, Bus, Pigeon, Overlook, Cup, Ball, Phone, Letter, Gift, Flower, Bell, Note, ModernCar, Sweet, OVERLOOK_SOLIDS} from './props';
import type {AutoStage} from './auto';
import {Busline, buslineSolids, busGroup} from '../bti/busline';
import {Cafe, cafeSolids} from '../bti/cafe';
import {StoryPropMesh, PROP_KINDS} from '../bti/storyprops';
import {Places, placesSolids} from '../bti/places';
import {Basket, Torch, Msg, Shade} from '../bti/props2';
/** bti2 = BTI worlds v2 (2026-12-06): 'bti2:street,cafe,park,home,hosp,school,roof' builds only the listed sets (no list = all) */
const sets = (w: string): string[] | null => (w.startsWith('bti2') ? (w.split(':')[1]?.split(',') ?? null) : null);
const has = (w: string, k: string) => { const l = sets(w); return !l || l.includes(k); };
/** town2 = BTI worlds v1: Busline at the origin + the cafe 300 m along x (never in view together; cut between them) */
export const CAFE_X = 300;
type Box = [number, number, number, number, number, number, string];
const cafeBoxes = (): Box[] => cafeSolids().map((b) => [b[0] + CAFE_X, b[1] + CAFE_X, b[2], b[3], b[4], b[5], b[6]] as Box);
export const worldSolids = (w: string): Box[] => w.startsWith('bti2') ? [...(has(w, 'street') ? buslineSolids() : []), ...(has(w, 'cafe') ? cafeBoxes() : []), ...placesSolids()] : w === 'town2' ? [...buslineSolids(), ...cafeSolids().map((b) => [b[0] + CAFE_X, b[1] + CAFE_X, b[2], b[3], b[4], b[5], b[6]] as Box)] : [...townSolids().filter((b) => !b[6].startsWith('far car')), ...OVERLOOK_SOLIDS];   // the kit's 1930s far cars are not drawn in IFVERSE
const Bus2: React.FC<{p: [number, number, number]}> = ({p}) => { const g = useMemo(() => busGroup(), []); return <primitive object={g} position={p} />; };
export const WorldSet: React.FC<{world: string; st: AutoStage; tod: any}> = ({world, st, tod}) => {
  const m = useMemo(M, []);
  const town2 = world === 'town2' || world.startsWith('bti2'), v2 = world.startsWith('bti2');
  return (<>
    {v2 ? <>{has(world, 'street') && <Busline />}{has(world, 'cafe') && <group position={[CAFE_X, 0, 0]}><Cafe /></group>}<Places only={sets(world)} /></> : town2 ? <><Busline /><group position={[CAFE_X, 0, 0]}><Cafe /></group></> : <><Town tod={tod} /><Overlook m={m} /></>}
    {st.props.map((pr, i) => {
      const p = pr.p;
      switch (pr.kind) {
        case 'bus': return town2 ? <Bus2 key={i} p={p} /> : <Bus key={i} x={p[0]} z={p[2]} m={m} spin={p[0] / 0.5} />;
        case 'car': return <ModernCar key={i} p={p} />;
        case 'pigeon': return <Pigeon key={i} p={p} flap={pr.t * 27} m={m} />;
        case 'cup': return <Cup key={i} p={p} m={m} />;
        case 'ball': return <Ball key={i} p={p} m={m} />;
        case 'phone': return <Phone key={i} p={p} />;
        case 'letter': return <Letter key={i} p={p} />;
        case 'gift': return <Gift key={i} p={p} />;
        case 'flower': return <Flower key={i} p={p} />;
        case 'sweet': return <Sweet key={i} p={p} />;
        case 'basket': return <Basket key={i} p={p} />;
        case 'torch': return <Torch key={i} p={p} t={pr.t} />;
        case 'torch2': return <group key={i} position={p} rotation={[0, Math.PI, 0]}><Torch p={[0, 0, 0]} t={pr.t} /></group>;
        case 'shade': return <Shade key={i} p={p} />;
        case 'note': return <Note key={i} p={p} t={pr.t} />;
        case 'bell': return <Bell key={i} p={p} t={pr.t} />;
        default: return pr.kind.startsWith('msg:') ? <Msg key={i} p={p} t={pr.t} text={pr.kind.slice(4)} /> : PROP_KINDS.includes(pr.kind) ? <StoryPropMesh key={i} pr={pr as any} /> : null;
      }
    })}
  </>);
};
