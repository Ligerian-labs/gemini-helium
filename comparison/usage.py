"""Reduce local Antigravity logs to the public counters used by measure.py."""
from hashlib import sha256
import json
from pathlib import Path

COUNTERS = ('input_tokens', 'output_tokens', 'cache_read_tokens', 'thinking_tokens', 'total_tokens')
TOOLS = {None, 'read_file', 'manage_task', 'run_command', 'edit_file', 'update_steps', 'write_file'}


def summarize(logdir, key):
    """Match the benchmark by retaining the final update for each step index."""
    steps = {}
    session = {}
    for suffix in ('.jsonl', '.return'):
        log = logdir / (key + suffix)
        if not log.exists():
            continue
        for line in log.read_text().splitlines():
            try:
                event = json.loads(line)
            except ValueError:
                continue
            if event.get('event') == 'init':
                run_id = 'run-' + sha256(event['conversation_id'].encode()).hexdigest()[:16]
                model = event['init']['model']
                if session and (session['conversation_id'] != run_id or session['model'] != model):
                    raise ValueError(f'Continuation changed session or model for {key}')
                session.update(conversation_id=run_id, model=model)
            elif event.get('event') == 'step_update':
                step = event['step_update']
                steps[step['step_index']] = step
            elif event.get('event') == 'result':
                if event['result'].get('error', '').startswith('print timeout after 20m0s'):
                    session['error'] = 'print timeout after 20m0s'
    if not session or not steps or not key.endswith('__' + session['model']):
        raise ValueError(f'Incomplete or mismatched logs for {key}')
    session['steps'] = []
    for index, step in steps.items():
        tool = step.get('tool_name')
        state = step['state']
        usage = {k: v for k, v in step.get('usage', {}).items() if k in COUNTERS}
        if tool not in TOOLS or state not in ('ERROR', 'DONE'):
            raise ValueError(f'Unexpected tool or state for {key}, step {index}')
        if type(index) is not int or any(type(v) is not int for v in usage.values()):
            raise ValueError(f'Unexpected counter for {key}')
        session['steps'].append(dict(index=index, state=state, tool_name=tool, usage=usage))
    return session


if __name__ == '__main__':
    here = Path(__file__).resolve().parent
    for log in sorted((here.parent/'work/bench').glob('*.jsonl')):
        folder = here/'runs'/log.stem
        usage = summarize(log.parent, log.stem)
        (folder/'usage.json').write_text(json.dumps(usage, indent=2) + '\n')
