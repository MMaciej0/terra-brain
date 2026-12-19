import { NestFactory } from '@nestjs/core';
import { input, password } from '@inquirer/prompts';
import { z } from 'zod';
import { CliModule } from './cli.module.js';
import { createUserSchema } from '../users/users.schemas.js';
import { UsersService } from '../users/users.service.js';
import { EmailTakenError } from '../users/users.errors.js';

const main = async () => {
  const app = await NestFactory.createApplicationContext(CliModule, {
    logger: ['error'],
  });

  try {
    const answers = {
      email: await input({ message: 'Email:' }),
      name: await input({ message: 'Name (optional):' }),
      password: await password({ message: 'Password:', mask: true }),
    };

    const result = createUserSchema.safeParse(answers);

    if (!result.success) {
      console.error(z.prettifyError(result.error));
      process.exitCode = 1;
      return;
    }

    const usersService = app.get(UsersService);

    const newUser = await usersService.create(result.data);

    console.log(`User created: #${newUser.id} ${newUser.email}`);
  } catch (error) {
    if (error instanceof Error && error.name === 'ExitPromptError') {
      console.error('Cancelled, no user created.');
      process.exitCode = 130;
      return;
    }

    if (error instanceof EmailTakenError) {
      console.error(`${error.message}.`);
      process.exitCode = 1;
      return;
    }

    throw error;
  } finally {
    await app.close();
  }
};

await main();
