import type { components } from './schema'

type Schemas = components['schemas']

export type Me = Schemas['Me']
export type KeyStatus = Schemas['KeyStatus']
export type Conversation = Schemas['Conversation']
export type Message = Schemas['Message']
export type Exchange = Schemas['Exchange']
export type Sentence = Schemas['Sentence']
export type Citation = Schemas['Citation']
export type AnswerStatus = Schemas['AnswerStatus']
export type Rating = Schemas['Rating']
export type ErrorCode = Schemas['ErrorCode']
export type AskStage = Schemas['AskStage']
export type AskEvent = Schemas['AskEvent']
