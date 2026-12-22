import { IAction, IValidationResult, IValidator, IRequest, IError } from './generic.interface';
import { IName, IUserDAO } from './user.interface';
import {
  IHash,
  IPasswordHasher,
  HashAlgorithm,
  IJwtToken,
  JwtTokenPayload,
} from './encryption.interface';
import { ISessionDAO, SessionInfo } from './auth.interface';
import { ITaskDAO, ITaskTimeInput } from './task.interface';
import { ILabelDAO } from './label.interface';
import { IFocusSessionDAO, IFocusSessionRangeInput } from './focus-session.interface';

export type {
  IAction,
  IName,
  IUserDAO,
  IValidationResult,
  IValidator,
  IRequest,
  IError,
  IHash,
  IPasswordHasher,
  HashAlgorithm,
  IJwtToken,
  JwtTokenPayload,
  ISessionDAO,
  SessionInfo,
  ITaskDAO,
  ITaskTimeInput,
  ILabelDAO,
  IFocusSessionDAO,
  IFocusSessionRangeInput,
};
