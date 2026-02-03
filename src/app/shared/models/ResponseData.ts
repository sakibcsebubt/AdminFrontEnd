export class ResponseData {
    ExecutionState: executionState;
    Message: string;
    data: any;
}

enum executionState {
  Failure = 0,
  Success = 10,
  Created = 20,
  Retrieved = 30,
  Updated = 40,
  Activated = 41,
  Inactivated = 42,
  Deleted = 50,
}
