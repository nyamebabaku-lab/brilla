// Fingerprint / face instead of the parent PIN or the admin PIN (Android apps only, off until turned on in Settings).
// Only a fingerprint or face counts here, never the phone's own PIN: children often know that one.
import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

const ON = 'brilla-fingerprint';
const NATIVE = Capacitor.getPlatform() === 'android';

/** Asks for the fingerprint. True only when it matched. */
export const askFingerprint = (reason) =>
  BiometricAuth.authenticate({ androidTitle: 'Brilla', reason, cancelTitle: 'Use my PIN', allowDeviceCredential: false, androidConfirmationRequired: false }).then(() => true, () => false);

/** { available: phone has a fingerprint or face set up, on, setOn } */
export function useFingerprint() {
  const [available, setAvailable] = useState(false);
  const [on, setState] = useState(() => localStorage.getItem(ON) === '1');
  useEffect(() => {
    if (NATIVE) BiometricAuth.checkBiometry().then((r) => setAvailable(r.isAvailable), () => {});
  }, []);
  const setOn = async (v) => {
    if (v && !(await askFingerprint('Confirm it is you'))) return;
    if (v) localStorage.setItem(ON, '1');
    else localStorage.removeItem(ON);
    setState(v);
  };
  return { available, on: on && available, setOn };
}
