import {test} from 'node:test';
import assert from 'node:assert/strict';
import {subscribeSessionResume} from '../src/lib/auth/session-visibility.ts';
function fixture(initial='visible'){const events=new EventTarget();let visibilityState=initial,calls=0;const document={get visibilityState(){return visibilityState;},addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events)};const unsubscribe=subscribeSessionResume(document,()=>calls++);return {get calls(){return calls;},change(state){visibilityState=state;events.dispatchEvent(new Event('visibilitychange'));},focus(){events.dispatchEvent(new Event('focus'));},unsubscribe};}
test('filter and popup focus do not trigger a session check',()=>{const f=fixture();f.focus();f.focus();assert.equal(f.calls,0);f.unsubscribe();});
test('visible events alone do not trigger session probes',()=>{const f=fixture();f.change('visible');f.change('visible');assert.equal(f.calls,0);f.unsubscribe();});
test('returning from a hidden tab checks exactly once',()=>{const f=fixture();f.change('hidden');f.change('visible');f.change('visible');assert.equal(f.calls,1);f.unsubscribe();});
test('a new real tab resume still checks the session',()=>{const f=fixture();for(let i=0;i<2;i++){f.change('hidden');f.change('visible');}assert.equal(f.calls,2);f.unsubscribe();});
test('cleanup prevents stale lifecycle subscriptions from checking sessions',()=>{const f=fixture();f.change('hidden');f.unsubscribe();f.change('visible');assert.equal(f.calls,0);});
test('a page initialized in the background checks on first visibility',()=>{const f=fixture('hidden');f.change('visible');assert.equal(f.calls,1);f.unsubscribe();});
