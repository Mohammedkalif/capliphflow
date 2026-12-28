import { api, topic } from './sections.js'

export const gettingStarted = [
  {
    id: 'guides',
    label: 'Overview',
    title: 'CaliphFlow documentation',
    intro:
      'Use CaliphFlow to build a transformer from PyTorch modules. Start with a complete model, or use a single stack or block inside your own network.',
  },
  { id: 'install', label: 'Installation', code: 'pip install caliphflow', language: 'sh' },
  {
    id: 'quickstart',
    label: 'Quickstart',
    title: 'Build a language model',
    intro:
      'A decoder predicts the next token using the tokens it has already seen. Give it the first three IDs in a sequence and use the last three IDs as the targets.',
    code: `import torch
from caliphflow import StackConfig, Transformer, TransformerConfig

model = Transformer(TransformerConfig(
    decoder=StackConfig(d_model=32, n_heads=4, n_layers=2),
    tgt_vocab_size=100,
    head="projection",
    loss="cross_entropy",
))

tokens = torch.tensor([[4, 8, 2, 9]])
out = model(tokens[:, :-1], targets=tokens[:, 1:])
assert out.logits.shape == (1, 3, 100)
out.loss.backward()`,
    sections: [
      topic(
        'Read the predictions',
        'The first prediction uses token `4` to predict `8`. The next uses `4, 8` to predict `2`. Each position gets 100 scores, one per vocabulary item. The model starts with random weights.',
      ),
      topic(
        'Update the weights',
        '`backward()` computes gradients. Run the following lines after the first example to apply one update. Call `zero_grad()` before the next backward pass unless you intend to accumulate gradients.',
        `optimizer = torch.optim.AdamW(model.parameters(), lr=0.001)
optimizer.step()
optimizer.zero_grad()`,
      ),
    ],
  },
  {
    id: 'api',
    label: 'API reference',
    intro:
      'Select a class or function to see what it accepts and returns. Import these names directly from `caliphflow`. In tensor shapes, B is batch size, T is sequence length and D is hidden width.',
  },
]

export const model = [
  {
    id: 'transformer',
    label: 'Transformer',
    intro:
      'Use `Transformer` when you want a single call to handle embeddings, attention, predictions and an optional loss. Configure an encoder for understanding a sequence, a decoder for predicting its continuation, or both for conditional generation.',
    sections: [
      api(
        'Transformer',
        '`Transformer(config)` builds a PyTorch module from a `TransformerConfig`. Call the model as `model(inputs)` so PyTorch runs its forward hooks.',
        {
          'forward(inputs, ...)':
            'Returns a `ModelOutput`. A decoder-only model takes its prompt in `inputs`. With both stacks, pass the source as `inputs` and the target prefix as `decoder_inputs`. Supply `targets` to compute the configured loss.',
          'encode(inputs, ...)':
            'Runs the source embedding and encoder and returns a `StackOutput`. Reuse it via `model(encoder_output=encoded, decoder_inputs=prefix)` without resending the source.',
          'decode(inputs, ...)':
            'Runs the decoder before the prediction head. For a paired model, pass `memory=encoded.last_hidden_state`. Supply `past_key_values` to reuse cached keys and values.',
          'get_config()':
            'Returns a structural copy of the model settings. Change the copy and construct a new model to use the new settings.',
          'validate()': 'Checks the stored configuration. Invalid settings raise an exception.',
          'get_layer(name)':
            'Looks up a submodule by its dotted path, such as `encoder.blocks.0.attention`.',
          'freeze(name="")':
            'Disables gradients for a submodule. Omit the name to freeze the entire model.',
          'unfreeze(name="")': 'Enables gradients for the named submodule or the entire model.',
          'count_parameters(trainable_only=False)':
            'Counts all parameter elements. Pass `True` to count only those that require gradients.',
          'estimate_memory()':
            'Returns the bytes used by parameters and buffers. Optimizer state and intermediate activations are excluded.',
          'summary(print_output=True)':
            'Returns a dictionary with architecture, parameter counts, memory and per-module totals. Set `print_output=False` for a silent lookup.',
          'initialize(policy)':
            'Applies an initialization policy such as `"normal"` or `"xavier"` in place. This can overwrite trained weights.',
          'save_pretrained(path)':
            'Exports weights, metadata and the configuration when it is serializable.',
          'from_pretrained(path, ...)':
            'Call this class method on `Transformer` to restore a model in evaluation mode. Pass `map_location` to select its device or `config` to supply the architecture explicitly.',
        },
      ),
      topic(
        'Inspect a layer',
        'Freezing an encoder leaves the prediction head trainable. You can confirm this by comparing the two parameter counts.',
        `from caliphflow import StackConfig, Transformer, TransformerConfig

model = Transformer(TransformerConfig(
    encoder=StackConfig(d_model=32, n_heads=4),
    src_vocab_size=100, head="projection", num_classes=2,
))
attention = model.get_layer("encoder.blocks.0.attention")
model.freeze("encoder")
assert model.count_parameters(True) < model.count_parameters()
model.unfreeze("encoder")`,
      ),
    ],
  },
  {
    id: 'configuration',
    label: 'Configuration',
    intro:
      'Start with a block, repeat it in a stack, then choose what the model takes in and predicts. Each configuration class controls a different part of that decision.',
    sections: [
      api(
        'BlockConfig',
        'Controls one layer. Set `attention`, `cross_attention`, `feedforward` and `normalization` by name or component specification. Use `norm_style="pre"` to normalize the input to each sublayer or `"post"` to normalize its residual sum. A custom `block` replaces the whole layer.',
        {
          'validate(d_model, n_heads, dropout)':
            'Checks the block against stack defaults, including positive dimensions, the normalization style and the dropout range.',
        },
      ),
      api(
        'StackConfig',
        'Sets `d_model`, `n_heads`, `n_layers`, `dropout` and `final_norm`. Set `block` to repeat one design. An explicit nonempty `blocks` list determines the order and depth instead.',
        {
          'expanded_blocks()':
            'Returns the ordered list of layer specifications, expanding a repeated block into one entry per layer.',
          'validate()': 'Checks sizes and dropout and validates each block configuration.',
        },
      ),
      api(
        'TransformerConfig',
        'Connects an `encoder`, a `decoder` or both to their embeddings, position encodings, head and loss. For token inputs, set `src_vocab_size` on the encoder and `tgt_vocab_size` on the decoder. Use `tie_weights=True` to share a compatible embedding matrix with the projection head.',
        {
          'validate()':
            'Checks that at least one stack exists. Sharing embeddings between stacks requires matching widths, vocabulary sizes and embedding specifications.',
        },
      ),
      topic(
        'Repeat a block',
        'Here both layers use four heads. Each head processes 16 of the 64 hidden features. Choose a width divisible by the number of heads.',
        `from caliphflow import BlockConfig, StackConfig, TransformerConfig

layer = BlockConfig(feedforward="swiglu", normalization="rmsnorm")
stack = StackConfig(d_model=64, n_heads=4, n_layers=2, block=layer)
config = TransformerConfig(decoder=stack, tgt_vocab_size=500)
config.validate()
assert len(stack.expanded_blocks()) == 2`,
      ),
    ],
  },
  {
    id: 'stacks',
    label: 'Stacks and blocks',
    intro:
      'Use a standalone stack when you already have embedded features shaped `[B, T, D]`. Use a block when you want to control the surrounding computation yourself.',
    sections: [
      api(
        'Stack',
        '`Stack(config, causal=False, context_dim=None)` applies blocks in order and then the final normalization. Its `config` property returns a copy of the settings.',
        {
          'forward(x, ...)':
            'Returns `StackOutput`. Request `return_hidden_states=True` for the input and layer states or `return_attentions=True` for attention weights.',
          'cache_length(past_key_values)':
            'Returns the number of cached positions, or zero for `None`. All layers must agree on the length.',
        },
      ),
      api(
        'Encoder',
        '`Encoder(config)` uses bidirectional self-attention. Each position can use every unmasked input token. Its inherited `forward(x, padding_mask=...)` preserves the input shape.',
      ),
      api(
        'Decoder',
        '`Decoder(config, context_dim=None)` uses causal self-attention. With `context_dim` set, pass encoder states of that width as `memory` to `forward`. The decoder projects this memory into its own attention space.',
      ),
      api(
        'Block',
        '`Block(config, d_model=..., n_heads=..., dropout=...)` runs self-attention, optional cross-attention and a feed-forward network. Each sublayer has its own residual connection.',
        {
          'forward(x, ...)':
            'Returns a `BlockOutput` with the same hidden shape as `x`. Pass `mask` for self-attention and `memory_mask` to restrict cross-attention.',
        },
      ),
      topic(
        'Connect stacks of different widths',
        'The decoder accepts 32-wide memory while retaining a hidden width of 48.',
        `import torch
from caliphflow import Encoder, Decoder

encoder = Encoder(d_model=32, n_heads=4)
decoder = Decoder(d_model=48, n_heads=4, context_dim=32)
source = encoder(torch.randn(2, 7, 32))
target = decoder(torch.randn(2, 3, 48), memory=source.last_hidden_state)
assert target.last_hidden_state.shape == (2, 3, 48)`,
      ),
    ],
  },
  {
    id: 'outputs',
    label: 'Outputs and caches',
    intro:
      'The return type tells you which stage produced a tensor. Use named fields to inspect predictions and intermediate values.',
    sections: [
      api(
        'ModelOutput',
        '`logits` holds prediction scores, or the final hidden states when no head is configured. `loss` is a scalar when targets and a loss are supplied. Read `encoder_output` and `decoder_output` to inspect each active stack.',
      ),
      api(
        'StackOutput',
        '`last_hidden_state` is the final tensor. Optional fields include `hidden_states`, `attentions`, `cross_attentions` and `past_key_values`. The last saved hidden state includes the final normalization.',
      ),
      api(
        'BlockOutput',
        '`hidden` is the next layer’s input. The optional fields are `attentions`, `cross_attention` and `cache`. A custom block must return this type and preserve the input shape.',
      ),
      api(
        'AttentionOutput',
        '`hidden` contains the mixed features. `weights` holds per-head attention when requested. `cache` carries projected keys and values for later calls.',
      ),
      api(
        'KVCache',
        'Stores `key` and `value` tensors shaped `[batch, KV heads, time, head width]`, plus optional `position_ids`.',
      ),
      api(
        'BlockCache',
        'Pairs a `self_attention` cache with an optional `cross_attention` cache. Pass one entry per decoder block in `past_key_values`.',
      ),
      topic(
        'Reuse a prompt',
        'After caching a prefix, send only the new IDs. Keep the model, device, data type, batch and encoder memory consistent. If you use a padding mask, include both cached and new positions.',
        `import torch
from caliphflow import StackConfig, Transformer, TransformerConfig

model = Transformer(TransformerConfig(
    decoder=StackConfig(), tgt_vocab_size=32, head="projection",
)).eval()
with torch.no_grad():
    prefix = model(torch.tensor([[2, 5, 8]]), use_cache=True)
    tail = model(torch.tensor([[4]]), use_cache=True,
                 past_key_values=prefix.past_key_values)
assert tail.logits.shape == (1, 1, 32)
assert model.decoder.cache_length(tail.past_key_values) == 4`,
      ),
    ],
  },
]
