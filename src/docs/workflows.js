import { api, topic } from './sections.js'

export const workflows = [
  {
    id: 'training',
    label: 'Trainer',
    intro:
      'Use `Trainer` to run a single-process training loop. Each batch can be an `(inputs, targets)` pair or a dictionary of model arguments. The default step uses the model’s configured loss unless you provide a separate loss function.',
    sections: [
      api(
        'TrainerConfig',
        'Set `epochs` to the total number of epochs. Choose `device`, `precision`, `accumulation_steps`, `max_grad_norm` and `log_every` to control updates. Precision can be `"fp32"`, `"bf16"` or CUDA-only `"fp16"`.',
        {
          'validate()':
            'Checks the epoch count, accumulation interval, clipping threshold, logging interval and precision settings.',
        },
      ),
      api(
        'Trainer',
        '`Trainer(model, train_loader=..., config=...)` moves the model to the configured device. Supply a validation loader, optimizer, scheduler, metrics or callbacks as needed. The default optimizer is AdamW.',
        {
          'fit()':
            'Trains until the configured total epoch count, evaluates when a validation loader exists and returns a `TrainingHistory`.',
          'train_epoch()':
            'Runs one pass through the training loader and returns the mean loss. Use `fit()` to advance epoch counters and run end-of-epoch callbacks.',
          'evaluate(loader=None)':
            'Evaluates without gradients and returns a dictionary containing `val_loss` and configured metrics. Defaults to the validation loader.',
          'save_checkpoint(path)':
            'Saves training state between epochs, including model and optimizer weights, counters, history and random number generator states.',
          'load_checkpoint(path)':
            'Restores a trusted checkpoint into a compatible trainer. Set the desired total epoch count before calling `fit()` to continue.',
        },
      ),
      topic(
        'Train on two short sequences',
        'The batch contains a pair of shifted tensors. Every position in the input has a corresponding next-token label.',
        `import torch
from caliphflow import (
    StackConfig, Trainer, TrainerConfig, Transformer, TransformerConfig,
)

model = Transformer(TransformerConfig(
    decoder=StackConfig(d_model=16, n_heads=2),
    tgt_vocab_size=12, head="projection", loss="cross_entropy",
))
ids = torch.tensor([[1, 2, 3], [4, 5, 6]])
batches = [(ids[:, :-1], ids[:, 1:])]
trainer = Trainer(model, train_loader=batches,
                  config=TrainerConfig(epochs=2))
history = trainer.fit()
assert len(history.epochs) == 2`,
      ),
      topic(
        'Use a custom training step',
        'Pass `step_fn` to the trainer when a batch needs extra processing. The function receives `(model, batch, loss_fn)` and must return a scalar loss, logits and targets.',
      ),
    ],
  },
  {
    id: 'callbacks',
    label: 'Callbacks and history',
    intro:
      'Callbacks run code at specific points during training. History keeps the measurements from each optimizer step and completed epoch.',
    sections: [
      api('Callback', 'Subclass `Callback` and pass an instance in `Trainer(..., callbacks=[...])`.', {
        'on_event(event, trainer, data)':
          'Receives the event name, active trainer and event details. Listen for `fit_start`, `epoch_start`, `step_end`, `overflow`, `epoch_end` or `fit_end`.',
      }),
      topic(
        'Print the loss once per epoch',
        'The epoch record includes `train_loss` and includes `val_loss` when the trainer runs validation.',
        `from caliphflow import Callback

class PrintLoss(Callback):
    def on_event(self, event, trainer, data):
        if event == "epoch_end":
            print(data["epoch"], data["train_loss"])`,
      ),
      api(
        'CheckpointCallback',
        '`CheckpointCallback(directory, every_epoch=1)` saves a resumable `checkpoint.pt` at the given epoch interval and on the final epoch.',
      ),
      api(
        'PlotCallback',
        '`PlotCallback(directory, every_epoch=1, every_steps=None)` writes history as JSON and draws training plots using Matplotlib.',
      ),
      api(
        'TrainingHistory',
        '`fit()` returns this record. Read `steps` for optimizer updates and `epochs` for training and validation summaries.',
        {
          'record_step(**values)': 'Adds measurements for one optimizer update to `steps`.',
          'record_epoch(**values)': 'Adds an epoch summary to `epochs`.',
          'state_dict()': 'Returns a dictionary containing copies of both lists.',
          'load_state_dict(state)': 'Restores the recorded steps and epochs from a dictionary.',
          'save(path)': 'Writes the history to a JSON file.',
          'plot(path=None, show=False)':
            'Returns a Matplotlib figure and optionally saves or displays it.',
        },
      ),
    ],
  },
  {
    id: 'generation',
    label: 'Generator',
    intro:
      'Use `Generator` with a decoder and a per-token output head. The model scores the next token. The generation strategy decides which token to append.',
    sections: [
      api(
        'GenerationConfig',
        '`strategy="greedy"` chooses the highest score. `"sampling"` draws from the distribution controlled by `temperature`, `top_k` and `top_p`. `"beam"` tracks multiple candidate sequences using `num_beams`. Set `max_new_tokens` to cap the continuation and `eos_token_id` to stop at an end token.',
        {
          'validate()':
            'Checks the strategy, token limits, sampling parameters, beam count and special token IDs.',
        },
      ),
      api(
        'Generator',
        '`Generator(model)` temporarily switches the model to evaluation mode. For encoder–decoder generation, supply `decoder_input_ids` or set `decoder_start_token_id` in the configuration.',
        {
          'generate(input_ids, *, config=None, ...)':
            'Returns the full decoder sequence, including the prompt or decoder prefix. Pass a padding mask for padded inputs.',
          'stream(input_ids, *, config=None, ...)':
            'Yields one new token tensor shaped `[B, 1]` at a time. Close the iterator if you stop early. Beam search recomputes prefixes and does not support streaming or caching.',
        },
      ),
      api(
        'sample_token',
        '`sample_token(logits, config, generator=None)` chooses one ID per row from scores shaped `[B, vocabulary]` using greedy selection or sampling. The result has shape `[B, 1]`.',
      ),
      topic(
        'Generate four tokens',
        'This untrained model demonstrates the output shape. Two input IDs plus four new IDs give a sequence of length six.',
        `import torch
from caliphflow import (
    GenerationConfig, Generator, StackConfig, Transformer, TransformerConfig,
)

model = Transformer(TransformerConfig(
    decoder=StackConfig(d_model=32, n_heads=4),
    tgt_vocab_size=100, head="projection",
))
prompt = torch.tensor([[3, 8]])
policy = GenerationConfig(strategy="sampling", top_k=10, max_new_tokens=4)
ids = Generator(model).generate(prompt, config=policy)
assert ids.shape == (1, 6)`,
      ),
    ],
  },
  {
    id: 'export',
    label: 'Save and load',
    intro:
      'Save a configuration to rebuild an architecture with fresh weights. Export a model to keep the learned weights. To continue an optimizer run, use a trainer checkpoint.',
    sections: [
      api(
        'save_config',
        '`save_config(config, path)` validates a `TransformerConfig` and writes JSON. Use registered component names and JSON-compatible arguments.',
      ),
      api(
        'load_config',
        '`load_config(path)` reads and validates a saved `TransformerConfig`. Pass it to `Transformer` to construct a new model.',
      ),
      api(
        'save_pretrained',
        '`save_pretrained(model, path)` writes model weights, metadata and the configuration when possible. It uses SafeTensors when available and otherwise saves a PyTorch state dictionary.',
      ),
      api(
        'load_pretrained',
        '`load_pretrained(path, map_location="cpu", strict=True)` restores a model in evaluation mode. A SafeTensors export requires the SafeTensors reader. Load PyTorch files only from trusted sources.',
      ),
      topic(
        'Check a round trip',
        'The methods on `Transformer` provide the same model export and restore operations. Evaluation mode disables dropout for the comparison.',
        `import torch
from caliphflow import StackConfig, Transformer, TransformerConfig

model = Transformer(TransformerConfig(
    encoder=StackConfig(d_model=16, n_heads=2), src_vocab_size=10,
)).eval()
model.save_pretrained("my_model")
restored = Transformer.from_pretrained("my_model")
tokens = torch.tensor([[1, 2]])
torch.testing.assert_close(model(tokens).logits, restored(tokens).logits)`,
      ),
      topic(
        'Restore a custom architecture',
        'Register custom factories before reloading the model. For injected modules, callables or `Shared` instances, provide a matching configuration with `Transformer.from_pretrained(path, config=config)`.',
      ),
    ],
  },
]

export const recipes = [
  {
    id: 'classification',
    label: 'Text classification',
    intro:
      'Use a bidirectional encoder for one prediction per input sequence. Here each row holds one sentence and zero marks padding. The projection head averages the valid hidden vectors before producing two class scores.',
    code: `import torch
from caliphflow import StackConfig, Transformer, TransformerConfig, padding_mask

model = Transformer(TransformerConfig(
    encoder=StackConfig(d_model=16, n_heads=2),
    src_vocab_size=20, head="projection",
    pooling="mean", num_classes=2, loss="cross_entropy",
))
ids = torch.tensor([[1, 3, 2], [5, 7, 0]])
out = model(ids, padding_mask=padding_mask(ids, 0),
            targets=torch.tensor([1, 0]))
assert out.logits.shape == (2, 2)
labels = out.logits.argmax(dim=-1)`,
    sections: [
      topic(
        'Read the result',
        '`labels` contains one predicted class ID per sentence. Pass `out.loss` to backpropagation during training. For evaluation, switch the trained model to `eval()` and omit the labels.',
      ),
    ],
  },
  {
    id: 'translation',
    label: 'Sequence translation',
    intro:
      'The encoder reads the source sequence. The decoder uses cross-attention to read that context while predicting target tokens. During training, give it the correct target prefix at every step. This is called teacher forcing.',
    code: `import torch
from caliphflow import StackConfig, Transformer, TransformerConfig

model = Transformer(TransformerConfig(
    encoder=StackConfig(d_model=32, n_heads=4),
    decoder=StackConfig(d_model=48, n_heads=4),
    src_vocab_size=100, tgt_vocab_size=120,
    head="projection", loss="cross_entropy",
))
source = torch.tensor([[4, 7, 2]])
target = torch.tensor([[1, 9, 3, 2]])
out = model(source, decoder_inputs=target[:, :-1], targets=target[:, 1:])
assert out.logits.shape == (1, 3, 120)`,
    sections: [
      topic(
        'Generate without the target',
        'At inference time, start the decoder with the start token and let it supply its own next inputs. Use a trained model for meaningful translations.',
        `from caliphflow import GenerationConfig, Generator

policy = GenerationConfig(
    decoder_start_token_id=1, eos_token_id=2, max_new_tokens=12,
)
predictions = Generator(model).generate(source, config=policy)`,
      ),
    ],
  },
  {
    id: 'vision',
    label: 'Image classification',
    intro:
      'Use a patch embedding to turn an image into a sequence. Learned positions keep track of patch order. Mean pooling combines the patch features into a single classification vector.',
    code: `import torch
from caliphflow import ComponentSpec, StackConfig, Transformer, TransformerConfig

model = Transformer(TransformerConfig(
    encoder=StackConfig(d_model=48, n_heads=4),
    src_embedding=ComponentSpec("patch", {"patch_size": 4, "in_channels": 3}),
    src_position="learned", max_seq_len=64,
    head="projection", num_classes=10, pooling="mean",
))
images = torch.randn(2, 3, 32, 32)
assert model(images).logits.shape == (2, 10)`,
    sections: [
      topic(
        'Choose the position table size',
        'The number of patches is `(height / patch_size) × (width / patch_size)`. With 32 × 32 inputs and 4 × 4 patches, the position table needs at least 64 entries.',
      ),
    ],
  },
  {
    id: 'troubleshooting',
    label: 'Troubleshooting',
    intro: 'Start with the inputs and the component settings that determine their shape.',
    sections: [
      topic(
        'Unknown component',
        'Inspect `registry.names(category)`. Check the spelling and import the module that performs registration before you build the model.',
      ),
      topic(
        'Head width mismatch',
        'Choose `d_model` divisible by `n_heads`. Rotary positions also require an even head width. Grouped-query attention requires `n_heads` divisible by `n_kv_heads`.',
      ),
      topic(
        'Unexpected loss on padding',
        'A padding mask controls attention and pooling. Replace padded cross-entropy labels with the ignore index, which defaults to `-100`.',
      ),
      topic(
        'Cached predictions differ',
        'Call `model.eval()` and pass only newly added tokens. Check that masks cover the entire key history and that position IDs describe the current chunk.',
      ),
      api(
        '__version__',
        'Read `caliphflow.__version__` to check the version of the package loaded by your Python interpreter.',
      ),
    ],
  },
]
