import { ref } from 'vue';
import { geneReaderService } from './geneReaderService';

export class LayerService {
    public static layers = ref<geneReaderService[]>([]);

    public static addLayer() {
        //const newService = new geneReaderService();
       // this.layers.value.push(newService);
        //return newService;
    }

    public static removeLayer(index: number) {
        this.layers.value.splice(index, 1);
    }
}