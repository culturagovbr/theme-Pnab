<?php

/**
 * @var MapasCulturais\App $app
 * @var MapasCulturais\Themes\BaseV2\Theme $this
 */

use MapasCulturais\i;

$this->import('
    mc-currency-input
    opportunity-resultado-escolha
');
?>
<input v-if="campo === 'numero'" type="number" :aria-label="coluna.nome" :min="coluna.minimo ?? undefined" :max="coluna.maximo ?? undefined" :placeholder="coluna.placeholder" :value="valor ?? ''" @input="definir($event.target.value)">
<mc-currency-input v-else-if="campo === 'moeda'" :aria-label="coluna.nome" :model-value="moeda" @input="esvaziaSemDigito" @update:model-value="definir($event)"></mc-currency-input>
<select v-else-if="campo === 'lista'" :aria-label="coluna.nome" :value="valor ?? ''" @change="definir($event.target.value)">
    <option value=""><?php i::_e('Selecione') ?></option>
    <option v-for="opcao in coluna.opcoes" :key="opcao" :value="opcao">{{ opcao }}</option>
</select>
<opportunity-resultado-escolha v-else-if="campo === 'varias'" :questao="questaoDasOpcoes" :valor="valor ?? []" @definir="definir($event)"></opportunity-resultado-escolha>
<input v-else-if="campo === 'data'" type="date" :aria-label="coluna.nome" :value="valor ?? ''" @input="definir($event.target.value)">
<input v-else-if="campo === 'texto' && mascara" v-maska :data-maska="mascara" type="text" :aria-label="coluna.nome" :placeholder="coluna.placeholder" :value="valor ?? ''" @input="definir($event.target.value)">
<input v-else-if="campo === 'texto'" type="text" :aria-label="coluna.nome" :maxlength="coluna.limite ?? undefined" :placeholder="coluna.placeholder" :value="valor ?? ''" @input="definir($event.target.value)">
<span v-else class="field__error">{{ translateMessage('coluna_desconhecida', { tipo: coluna.tipo }) }}</span>
