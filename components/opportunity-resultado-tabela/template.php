<?php

/**
 * @var MapasCulturais\App $app
 * @var MapasCulturais\Themes\BaseV2\Theme $this
 */

use MapasCulturais\i;

$this->import('
    mc-modal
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
                <th v-if="podeEditar || podeRemover"></th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="(linha, indice) in linhasExibidas" :key="indice">
                <td v-for="coluna in colunas" :key="coluna.id">
                    <opportunity-resultado-celula v-if="isEditavelNaLinha(coluna, indice)" :coluna="coluna" :valor="linha[coluna.id] ?? null" @definir="definir(indice, coluna, $event)"></opportunity-resultado-celula>
                    <span v-else>{{ exibicao(coluna, linha) }}</span>
                </td>
                <td v-if="podeEditar || podeRemover" class="resultado-formulario__tabela-remover">
                    <button v-if="podeEditar" type="button" class="button button--sm button--text" @click="abrirModal(indice)"><?php i::_e('Editar') ?></button>
                    <button v-if="podeRemover" type="button" class="button button--sm button--text" @click="remover(indice)"><?php i::_e('Remover') ?></button>
                </td>
            </tr>
        </tbody>
        <tfoot v-if="rodape">
            <tr>
                <td v-for="(celula, indice) in rodape" :key="colunas[indice].id">{{ celula }}</td>
                <td v-if="podeEditar || podeRemover"></td>
            </tr>
        </tfoot>
    </table>

    <p v-if="isComissao && !linhas.length" class="field__error">{{ translateMessage('comissao_sem_avaliadores') }}</p>

    <button v-if="podeAdicionar" type="button" class="button button--sm button--secondary" :disabled="isNoLimite" @click="adicionar">
        {{ rotuloAdicionar }}
    </button>

    <mc-modal v-if="isViaModal" ref="modal" :title="tituloDoModal" classes="resultado-formulario__modal">
        <div class="grid-12">
            <div v-for="coluna in colunas" :key="coluna.id" class="field col-12">
                <label class="field__title">
                    {{ coluna.nome }}
                    <span v-if="coluna.obrigatoria && !isFixa(coluna)" class="required">*</span>
                </label>
                <span v-if="isFixa(coluna)">{{ exibicao(coluna, rascunho) }}</span>
                <div v-else class="field__input">
                    <opportunity-resultado-celula :coluna="coluna" :valor="rascunho[coluna.id] ?? null" @definir="definirNoRascunho(coluna, $event)"></opportunity-resultado-celula>
                </div>
            </div>
        </div>

        <template #actions="modal">
            <button type="button" class="button button--text" @click="modal.close()"><?php i::_e('Cancelar') ?></button>
            <button type="button" class="button button--primary" @click="confirmarRascunho(modal)"><?php i::_e('Salvar') ?></button>
        </template>
    </mc-modal>
</div>
