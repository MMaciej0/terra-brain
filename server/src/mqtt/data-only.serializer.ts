import { MqttRecord } from '@nestjs/microservices';
import type { OutgoingEvent, Serializer } from '@nestjs/microservices';

/**
 * Publishes only the message data as JSON, without Nest's
 * `{ pattern, data }` envelope, so the board gets plain `{"state":"on"}`.
 */
export class DataOnlySerializer implements Serializer {
  serialize(packet: OutgoingEvent): string {
    // A message built with MqttRecordBuilder (for retain or QoS) wraps the data.
    const data =
      packet.data instanceof MqttRecord ? packet.data.data : packet.data;
    return JSON.stringify(data);
  }
}
