/* global beforeEach */

const HikConnectLockAccessory = require('./accessory');

describe('HikConnectLockAccessory', () => {
  let accessory;

  beforeEach(() => {
    accessory = Object.create(HikConnectLockAccessory.prototype);
    accessory.Characteristic = {
      LockCurrentState: { SECURED: 1, UNSECURED: 0 },
      LockTargetState: { SECURED: 1, UNSECURED: 0 }
    };
    accessory.device = { serial: 'deviceSerial', lockChannel: 1, lockIndex: 0 };
    accessory.hikConnectClient = { unlock: jest.fn().mockResolvedValue() };
    accessory.service = {
      getCharacteristic: jest.fn().mockReturnValue({ updateValue: jest.fn() })
    };
    accessory.log = { error: jest.fn() };
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('does not unlock when the target state is secured', async () => {
    await accessory.handleLockTargetStateSet(
      accessory.Characteristic.LockTargetState.SECURED
    );

    expect(accessory.hikConnectClient.unlock).not.toHaveBeenCalled();
    expect(accessory.service.getCharacteristic).not.toHaveBeenCalled();
    expect(jest.getTimerCount()).toBe(0);
  });

  it('unlocks when the target state is unsecured', async () => {
    await accessory.handleLockTargetStateSet(
      accessory.Characteristic.LockTargetState.UNSECURED
    );

    expect(accessory.hikConnectClient.unlock).toHaveBeenCalledTimes(1);
    expect(accessory.hikConnectClient.unlock).toHaveBeenCalledWith(
      'deviceSerial', 1, 0
    );
  });
});
