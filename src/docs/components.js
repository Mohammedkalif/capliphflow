import { api, topic } from './sections.js'

export const components = [
  {
    id: 'embeddings',
    label: 'Embeddings',
    intro:
      'Choose an embedding based on what a single item in your batch represents. All three built-in embeddings produce a sequence of hidden vectors.',
    sections: [
      api(
        'TokenEmbedding',
        '`TokenEmbedding(vocab_size, d_model, padding_idx=None)` maps each integer ID to a learned vector. `forward(x)` converts `[B, T]` into `[B, T, D]`. Set `padding_idx` to keep the padding row from receiving embedding gradients. Use a padding mask to exclude these positions from attention.',
      ),
      api(
        'LinearEmbedding',
        '`LinearEmbedding(input_dim, d_model)` projects continuous features at each time step. `forward(x)` maps `[B, T, input_dim]` to `[B, T, D]`. Choose it for measurements or precomputed features.',
      ),
      api(
        'PatchEmbedding',
        '`PatchEmbedding(d_model, patch_size=16, in_channels=3)` uses a strided convolution to split images into nonoverlapping patches. `forward(x)` accepts `[B, C, H, W]`. Both image dimensions must be divisible by the patch size.',
      ),
      topic(
        'Turn a batch of images into tokens',
        'Each side of a 32 × 32 image contains eight patches of width four. This gives the encoder 64 vectors per image.',
        `import torch
from caliphflow import PatchEmbedding

embed = PatchEmbedding(d_model=48, patch_size=4, in_channels=3)
patches = embed(torch.randn(2, 3, 32, 32))
assert patches.shape == (2, 64, 48)`,
      ),
    ],
  },
  {
    id: 'attention',
    label: 'Attention',
    intro:
      'An attention layer uses each query to select information from keys and values. The variants differ in how many sets of keys and values the query heads share.',
    sections: [
      api(
        'Attention',
        'Subclass this interface to implement an attention mechanism. Return an `AttentionOutput`. Declare `supports_cache=True` or `supports_position_ids=True` only if your implementation handles the corresponding arguments.',
        {
          'forward(x, *, context=None, mask=None, ...)':
            'Use `x` for queries. With no context, derive keys and values from the same input. For cross-attention, take them from `context`. Respect `causal` and `mask` and provide weights when `return_weights=True`.',
        },
      ),
      api(
        'MultiHeadAttention',
        '`MultiHeadAttention(d_model, n_heads)` gives each query head its own keys and values by default. `forward(x, ...)` returns hidden features with the same width as the queries. Select it with `attention="multihead"`.',
      ),
      api(
        'GroupedQueryAttention',
        '`GroupedQueryAttention(d_model, n_heads, n_kv_heads)` shares keys and values within groups. The query head count must be divisible by `n_kv_heads`. The cache stores only the key/value heads.',
      ),
      api(
        'MultiQueryAttention',
        '`MultiQueryAttention(d_model, n_heads)` uses one key/value head for all query heads. Select it with `attention="multi_query"`. All three built-in variants accept the same forward arguments.',
      ),
      topic(
        'Inspect attention weights',
        'The four query heads share two key/value heads. The returned weights still have one matrix for each query head.',
        `import torch
from caliphflow import GroupedQueryAttention

attention = GroupedQueryAttention(32, n_heads=4, n_kv_heads=2)
out = attention(torch.randn(1, 5, 32), causal=True,
                return_weights=True, use_cache=True)
assert out.weights.shape == (1, 4, 5, 5)
assert out.cache.key.shape == (1, 2, 5, 8)`,
      ),
    ],
  },
  {
    id: 'positions',
    label: 'Position encodings',
    intro:
      'Set `src_position` for the encoder and `tgt_position` for the decoder. Absolute encodings add a vector to each embedding. Rotary positions and ALiBi change the attention calculation itself.',
    sections: [
      api('PositionEncoding', 'Base class for an encoding that operates on embedded inputs.', {
        'forward(x, *, offset=0, position_ids=None)':
          'Return a tensor with the same shape as `x`. The offset selects the starting position. Explicit integer IDs shaped `[B, T]` allow each row to use different positions.',
      }),
      api(
        'SinusoidalPositionEncoding',
        '`"sinusoidal"` adds fixed sine and cosine vectors. Its `forward` method looks up positions within a table of length `max_seq_len`.',
      ),
      api(
        'LearnedPositionEncoding',
        '`"learned"` adds trainable position vectors. Keep every position ID below `max_seq_len`.',
      ),
      api(
        'IdentityPositionEncoding',
        '`"none"` returns the input unchanged. Use it when your inputs already encode order.',
      ),
      api(
        'RotaryPositionEncoding',
        '`"rotary"` or `"rope"` rotates pairs of coordinates in projected queries and keys. `forward(x, position_ids)` takes a four-dimensional tensor with an even head width.',
      ),
      api(
        'ALiBiPositionBias',
        '`"alibi"` adds a distance penalty to attention scores. `forward(query_positions, key_positions)` returns a bias shaped `[B, heads, queries, keys]`.',
      ),
    ],
  },
  {
    id: 'layers',
    label: 'Feed-forward and norm',
    intro:
      'Attention mixes positions. The feed-forward network then transforms the features at each position independently. Normalization controls the scale of those features.',
    sections: [
      api(
        'FeedForward',
        '`FeedForward(d_model, d_ff)` projects to an intermediate width, applies an activation and dropout, then projects back to `d_model`. `forward(x)` preserves shape. The registry name is `"mlp"` and the default activation is GELU.',
      ),
      api(
        'GatedFeedForward',
        '`forward(x)` multiplies an activated gate by a second projection before dropout and the final projection. Choose `activation` when constructing the module.',
      ),
      api(
        'SwiGLU',
        'A gated network that uses SiLU for its gate. Select it with `feedforward="swiglu"`.',
      ),
      api('GEGLU', 'A gated network that uses GELU for its gate. Select it with `feedforward="geglu"`.'),
      api(
        'LayerNorm',
        '`LayerNorm(d_model)` centers features and normalizes their variance on the last dimension. `forward(x)` leaves the dimensions intact.',
      ),
      api(
        'RMSNorm',
        '`RMSNorm(d_model)` rescales the final dimension using the root mean square without subtracting the mean. Set `normalization="rmsnorm"` in the block and `final_norm="rmsnorm"` in the stack to use it in both places.',
      ),
    ],
  },
  {
    id: 'heads',
    label: 'Heads and losses',
    intro:
      'Use a prediction head to map hidden vectors to output scores. Choose a loss that accepts the shape and type of your targets.',
    sections: [
      api(
        'OutputHead',
        'Implement `forward(x, padding_mask=None)` to return prediction scores from hidden states. A custom token head can declare `supports_cache=True` if it works on one chunk at a time.',
      ),
      api(
        'ProjectionHead',
        'A linear projection produces one score vector per token or per sequence. Set `num_classes` on `TransformerConfig` for sequence classification, or use `output_dim` for a fixed output width.',
        {
          'forward(x, *, padding_mask=None)':
            'Optionally pool over valid tokens, then project to scores. A pooled head needs the full sequence and cannot use a decoder cache.',
          'tie_weight(weight)':
            'Reuses an embedding parameter as the projection matrix. Both matrices must have the same shape.',
        },
      ),
      api(
        'pool_sequence',
        '`pool_sequence(x, padding_mask, pooling)` reduces `[B, T, D]` to `[B, D]`. Choose `"first"`, `"last"`, `"mean"` or `"max"`. A fully masked row produces a zero vector.',
      ),
      api(
        'CrossEntropy',
        '`CrossEntropy(ignore_index=-100, label_smoothing=0.0)` compares scores with integer class IDs. Set `loss="cross_entropy"` to use it in a model. For continuous targets or independent binary labels, use `"mse"` or `"bce_logits"` respectively.',
        {
          'forward(logits, targets)':
            'Returns the mean loss over valid targets. Use `torch.long` labels with the same shape as the logits except for the final class dimension.',
          'valid_count(targets)':
            'Counts targets other than the ignore index. An entirely ignored batch has a differentiable zero loss.',
        },
      ),
    ],
  },
  {
    id: 'masks',
    label: 'Masks and utilities',
    intro:
      'In a boolean mask, `True` marks a valid token or an allowed attention pair. A padding mask excludes keys from attention and tokens from pooling. To ignore padded targets in cross-entropy, set their labels to `-100` separately.',
    sections: [
      api(
        'padding_mask',
        '`padding_mask(input_ids, pad_token_id)` returns a boolean tensor shaped like the input IDs. Each non-padding ID becomes `True`.',
      ),
      api(
        'causal_mask',
        '`causal_mask(query_len, key_len, offset=0)` allows each query to see its own position and earlier keys. When continuing a cached prefix, set `offset` to the number of previous positions.',
      ),
      api(
        'combine_masks',
        '`combine_masks(attention_mask, key_padding_mask, batch=..., query_len=..., key_len=..., device=...)` merges the two constraints into a broadcastable mask. Floating masks use additive biases, with negative infinity for blocked keys.',
      ),
      api(
        'seed_everything',
        '`seed_everything(seed, deterministic=False)` sets seeds for Python, NumPy and PyTorch. Set `deterministic=True` to request deterministic PyTorch algorithms.',
      ),
      topic(
        'Mask future tokens and padding',
        'The third key is padding, so even the last query cannot attend to it.',
        `import torch
from caliphflow import padding_mask, causal_mask, combine_masks

ids = torch.tensor([[7, 9, 0]])
mask = combine_masks(
    causal_mask(3, 3), padding_mask(ids, 0),
    batch=1, query_len=3, key_len=3, device=ids.device,
)
assert mask[0, 0, 2].tolist() == [True, True, False]`,
      ),
    ],
  },
]
