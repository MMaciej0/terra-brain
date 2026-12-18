import { Test, TestingModule } from '@nestjs/testing';
import { Subject } from 'rxjs';
import { BoardService } from './board.service.js';

describe('BoardService', () => {
  let service: BoardService;
  let brokerStatus: Subject<string>;

  beforeEach(async () => {
    // A fake client: the test pushes connection statuses into this Subject.
    // Plain strings, because Nest's MqttStatus is a const enum the tests can't use as values.
    brokerStatus = new Subject<string>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BoardService,
        { provide: 'MQTT_CLIENT', useValue: { status: brokerStatus } },
      ],
    }).compile();

    service = module.get<BoardService>(BoardService);
    // Nest calls this only when a real app starts, so the test calls it itself.
    service.onModuleInit();
  });

  describe('status', () => {
    it('is unknown until the first status message', () => {
      expect(service.getStatus()).toBe('unknown');
    });

    it('returns the last status reported', () => {
      service.updateStatus('online');
      service.updateStatus('offline');

      expect(service.getStatus()).toBe('offline');
    });
  });

  describe('broker connection', () => {
    it.each(['reconnecting', 'closed', 'disconnected'])(
      'forgets the status when the connection is %s',
      (status) => {
        service.updateStatus('online');

        brokerStatus.next(status);

        expect(service.getStatus()).toBe('unknown');
      },
    );

    it('keeps the status when the connection is back', () => {
      service.updateStatus('online');

      brokerStatus.next('connected');

      expect(service.getStatus()).toBe('online');
    });
  });

  // Differs from LightService: the status also changes without a message from the board.
  describe('status$', () => {
    let received: string[];

    beforeEach(() => {
      received = [];
      service.status$.subscribe((s) => received.push(s));
    });

    it('skips a status the board repeats', () => {
      service.updateStatus('offline');
      service.updateStatus('offline');
      service.updateStatus('online');

      expect(received).toEqual(['unknown', 'offline', 'online']);
    });

    it('emits unknown once while the broker keeps reconnecting', () => {
      service.updateStatus('online');
      brokerStatus.next('reconnecting');
      brokerStatus.next('reconnecting');
      brokerStatus.next('reconnecting');

      expect(received).toEqual(['unknown', 'online', 'unknown']);
    });
  });
});
