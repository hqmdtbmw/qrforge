// One stable id per device, kept in localStorage. I use it for the bits that
// need to tell devices apart without an account: the fraud check when a
// profile is created, and the one-download-per-device limits. A device that
// has never had one gets a fresh id the first time I ask, instead of
// falling back to a shared placeholder that every device would collide on.
export function getPersistentDeviceId(): string {
  let id = localStorage.getItem('qrforge_device_id');
  if (!id) {
    id = 'dev_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
    localStorage.setItem('qrforge_device_id', id);
  }
  return id;
}
