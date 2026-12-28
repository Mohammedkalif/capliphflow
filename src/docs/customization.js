import { api, topic } from './sections.js'

export const customization = [
  {
    id: 'components',
    label: 'Register a component',
    intro:
      'Register a component when you want to reuse a PyTorch module by name. A feed-forward component receives hidden vectors and must return the same shape so the block can add its residual connection.',
    sections: [
      topic(
        'Define the module',
        'The decorator associates the name `"compact_mlp"` with a class in the `"feedforward"` category. The block supplies `d_model`. The optional `width` controls the size of the intermediate layer.',
        `from torch import nn
from caliphflow import register_component

@register_component("feedforward", "compact_mlp")
class CompactMLP(nn.Module):
    def __init__(self, d_model, width=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(d_model, width),
            nn.ReLU(),
            nn.Linear(width, d_model),
        )

    def forward(self, x):
        return self.net(x)`,
      ),
      topic(
        'Select it in a block',
        'Run this in the same Python session. Use `feedforward="compact_mlp"` to accept the default width, or supply a `ComponentSpec` to change it. Each block builds its own module.',
        `import torch
from caliphflow import BlockConfig, ComponentSpec, Encoder, StackConfig

layer = BlockConfig(
    feedforward=ComponentSpec("compact_mlp", {"width": 24})
)
encoder = Encoder(StackConfig(d_model=16, n_heads=2, block=layer))
out = encoder(torch.randn(2, 5, 16))
assert out.last_hidden_state.shape == (2, 5, 16)
assert isinstance(encoder.blocks[0].feedforward, CompactMLP)`,
      ),
      topic(
        'Reuse the name',
        'Import the code that registers the class before constructing or restoring a model that uses it. A saved configuration records the name and arguments. Your Python code provides the implementation.',
      ),
    ],
  },
  {
    id: 'override',
    label: 'Override a component',
    intro:
      'Choose the scope of the change first. A block setting affects only that layer. Replacing a registry entry affects future lookups of that name across the Python process.',
    sections: [
      topic(
        'Change one layer',
        'Pass a list to `StackConfig.blocks`. The first block uses the default MLP. The second switches to SwiGLU and RMSNorm. Other models keep their defaults.',
        `from caliphflow import BlockConfig, Encoder, StackConfig, SwiGLU

encoder = Encoder(StackConfig(
    d_model=32, n_heads=4,
    blocks=[
        BlockConfig(),
        BlockConfig(feedforward="swiglu", normalization="rmsnorm"),
    ],
))
assert isinstance(encoder.blocks[1].feedforward, SwiGLU)`,
      ),
      topic(
        'Override a constructor argument',
        'Use a `ComponentSpec` when you want the same implementation with different settings. Here the explicit `d_ff=96` wins over the block’s `d_ff=128`. The activation changes from GELU to ReLU.',
        `from caliphflow import BlockConfig, ComponentSpec, Encoder, StackConfig

spec = ComponentSpec("mlp", {"activation": "relu", "d_ff": 96})
layer = BlockConfig(d_ff=128, feedforward=spec)
encoder = Encoder(StackConfig(block=layer))
assert encoder.blocks[0].feedforward.net[0].out_features == 96`,
      ),
      topic(
        'Replace a registered implementation',
        'To change what `"mlp"` builds, save its factory with `registry.get` and register a replacement with `replace=True`. Without that flag a duplicate name raises `ValueError`. Restore the original in `finally` so later builds use the default again.',
        `from caliphflow import Encoder, SwiGLU, register_component, registry

original = registry.get("feedforward", "mlp")
try:
    register_component("feedforward", "mlp", SwiGLU, replace=True)
    encoder = Encoder(d_model=32, n_heads=4)
finally:
    register_component("feedforward", "mlp", original, replace=True)

# Restoring the name leaves the existing encoder unchanged.
assert isinstance(encoder.blocks[0].feedforward, SwiGLU)
assert registry.get("feedforward", "mlp") is original`,
      ),
      topic(
        'Choose a stable name for saved models',
        'A model built during the replacement still records the name `"mlp"`. Restoring it requires the same replacement. For reusable checkpoints, register a distinct name so the configuration identifies your implementation.',
      ),
    ],
  },
  {
    id: 'registry',
    label: 'Registry and sharing',
    intro:
      'The registry maps a category and name to a callable. A factory is a callable that creates a module. This lets a configuration describe how to build a layer before the model exists.',
    sections: [
      api(
        'Registry',
        '`Registry()` creates an independent collection. The model builder uses the shared `registry` exported by CaliphFlow.',
        {
          'register(category, name, factory=None, *, replace=False)':
            'Stores a class or factory. Omit the factory to use the decorator form. Registering an already constructed module raises `TypeError`.',
          'names(category)':
            'Returns a sorted tuple of registered names. An unknown category gives an empty tuple.',
          'get(category, name)':
            'Returns the factory without calling it. An unknown name raises `ValueError` and lists the available choices.',
          'build(category, spec, *, clone=False, **defaults)':
            'Creates a module from a name, specification or callable. The builder forwards supported defaults and then applies explicit arguments. With a module instance, `clone=True` requests an independent copy.',
        },
      ),
      api(
        'registry',
        'The shared `Registry` instance. Inspect `registry.names("attention")` or `registry.names("feedforward")` to discover choices in the current process.',
      ),
      api(
        'register_component',
        'An alias for `registry.register`. Use `@register_component(category, name)` on a class or function, or call `register_component(category, name, factory)` directly.',
      ),
      api(
        'ComponentSpec',
        '`ComponentSpec(name, kwargs)` pairs a registered name with explicit constructor arguments. Use JSON-compatible arguments for portable configurations.',
      ),
      api(
        'Shared',
        '`Shared(module)` tells the block builder to reuse one module instance. An ordinary module passed into a repeated block is copied per layer. Use sharing when updates in one layer should affect the others.',
      ),
      topic(
        'Share a feed-forward network',
        'Both layers below use the same parameters. Each still owns its own attention and normalization modules.',
        `from caliphflow import BlockConfig, Encoder, Shared, StackConfig, registry

ff = registry.build("feedforward", "mlp", d_model=32, d_ff=64)
encoder = Encoder(StackConfig(
    d_model=32, n_heads=4, n_layers=2,
    block=BlockConfig(feedforward=Shared(ff)),
))
assert encoder.blocks[0].feedforward is encoder.blocks[1].feedforward`,
      ),
    ],
  },
  {
    id: 'blocks',
    label: 'Custom blocks',
    intro:
      'Replace the whole block when you need to change the order of operations or the residual path. To swap a single sublayer, use the corresponding field on `BlockConfig`.',
    sections: [
      api(
        'TransformerBlock',
        'Subclass `TransformerBlock` to define how hidden states move through a layer. The stack passes masks, optional encoder memory and cache settings as keyword arguments.',
        {
          'forward(x, *, mask=None, ...)':
            'Return `BlockOutput(hidden=...)` with the same shape as `x`. A decoder block must enforce causality and handle encoder memory if it uses cross-attention.',
        },
      ),
      topic(
        'Run two branches in parallel',
        'This encoder block normalizes once, sends the same features to attention and the feed-forward network, then adds both results to the input. It forwards the mask and returns attention weights when requested.',
        `import torch
from torch import nn
from caliphflow import (
    BlockConfig, BlockOutput, Encoder, FeedForward,
    MultiHeadAttention, StackConfig, TransformerBlock,
    register_component,
)

@register_component("block", "parallel_encoder")
class ParallelEncoder(TransformerBlock):
    def __init__(self, d_model, n_heads, d_ff):
        super().__init__()
        self.norm = nn.LayerNorm(d_model)
        self.attn = MultiHeadAttention(d_model, n_heads)
        self.ff = FeedForward(d_model, d_ff)

    def forward(self, x, *, mask=None, return_attentions=False, **kwargs):
        h = self.norm(x)
        a = self.attn(h, mask=mask, return_weights=return_attentions)
        return BlockOutput(x + a.hidden + self.ff(h), attentions=a.weights)

encoder = Encoder(StackConfig(
    d_model=16, n_heads=2, n_layers=1,
    block=BlockConfig(block="parallel_encoder", d_ff=32),
))
out = encoder(torch.randn(1, 4, 16), return_attentions=True)
assert out.attentions[0].shape == (1, 2, 4, 4)`,
      ),
      topic(
        'Accept optional arguments',
        'When you use `BlockConfig(block=...)`, declare `d_ff` or `norm_style` by name to receive those settings. Only opt into `supports_position_ids` or `supports_cache` if the block implements that behavior.',
      ),
    ],
  },
]
