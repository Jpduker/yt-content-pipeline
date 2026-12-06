# One-time: copy kokoro-v1.0.onnx with its phoneme-duration tensor exposed as an output named "duration",
# so kokoro_onnx.create_timed() returns per-phoneme timings (no ASR, no download).
#   python make_timed_model.py <kokoro-v1.0.onnx> <kokoro-v1.0-timed.onnx>      (needs: pip install onnx)
import sys, onnx
from onnx import helper, TensorProto
m = onnx.load(sys.argv[1])
cast = next(n for n in m.graph.node if n.name == '/encoder/Cast')   # rounded, clipped frames per token → int64
m.graph.node.append(helper.make_node('Identity', [cast.output[0]], ['duration'], name='expose_duration'))
m.graph.output.append(helper.make_tensor_value_info('duration', TensorProto.INT64, None))
onnx.save(m, sys.argv[2]); print('wrote', sys.argv[2])
