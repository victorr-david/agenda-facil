// Padroniza o JSON de saída: _id vira id; remove __v e senha
export const toJSONOptions = {
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.senha;
    return ret;
  },
};
