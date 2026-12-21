<?php

/**
 * @var MapasCulturais\App $app
 * @var MapasCulturais\Themes\BaseV2\Theme $this
 */

use MapasCulturais\i;

$this->import('
    opportunity-resultado-celula
');
?>
<div class="resultado-formulario__tabela">
    <table>
        <thead>
            <tr>
                <th v-for="coluna in colunas" :key="coluna.id">
                    {{ coluna.nome }}
                    <span v-if="coluna.obrigatoria && !isFixa(coluna)" class="required">*</span>
                </th>
                <th v-if="podeRemover"></th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="(linha, indice) in linhasExibidas" :key="indice">
                <td v-for="coluna in colunas" :key="coluna.id">
                    <opportunity-resultado-celula v-if="isEditavelNaLinha(coluna, indice)" :coluna="coluna" :valor="linha[coluna.id] ?? null" @definir="definir(indice, coluna, $event)"></opportunity-resultado-celula>
                    <span v-else>{{ exibicao(coluna, linha) }}</span>
                </td>
                <td v-if="podeRemover" class="resultado-formulario__tabela-remover">
                    <button type="button" class="button button--sm button--text" @click="remover(indice)"><?php i::_e('Remover') ?></button>
                </td>
            </tr>
        </tbody>
        <tfoot v-if="rodape">
            <tr>
                <td v-for="(celula, indice) in rodape" :key="colunas[indice].id">{{ celula }}</td>
                <td v-if="podeRemover"></td>
            </tr>
        </tfoot>
    </table>

    <p v-if="isComissao && !linhas.length" class="field__error">{{ translateMessage('comissao_sem_avaliadores') }}</p>

    <button v-if="podeAdicionar" type="button" class="button button--sm button--secondary" :disabled="isNoLimite" @click="adicionar">
        {{ rotuloAdicionar }}
    </button>
</div>
